import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    const { data: profile, error: profileError } = await supabase
      .from('flutter')
      .select('id')
      .eq('email', user.email)
      .maybeSingle();

    if (profileError || !profile) {
      throw new Error('Profile not found');
    }

    const sampleTransactions = [
      {
        user_id: profile.id,
        bill_amount: 125.50,
        points_earned: 250,
        points_spent: 0,
        notes: 'Coffee and pastries at Coffee Shop',
      },
      {
        user_id: profile.id,
        bill_amount: 250.00,
        points_earned: 500,
        points_spent: 0,
        notes: 'Dinner for two at Restaurant',
      },
      {
        user_id: profile.id,
        bill_amount: 0,
        points_earned: 0,
        points_spent: 100,
        notes: 'Redeemed for $10 discount at Gift Shop',
      },
      {
        user_id: profile.id,
        bill_amount: 375.00,
        points_earned: 750,
        points_spent: 0,
        notes: 'Laptop accessories at Electronics Store',
      },
      {
        user_id: profile.id,
        bill_amount: 75.00,
        points_earned: 150,
        points_spent: 0,
        notes: 'Fuel purchase at Gas Station',
      },
    ];

    const { error: insertError } = await supabase
      .from('transactions')
      .insert(sampleTransactions);

    if (insertError) {
      throw insertError;
    }

    const { data: updatedProfile } = await supabase
      .from('user_extras')
      .select('points')
      .eq('id', profile.id)
      .maybeSingle();

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Sample data added successfully',
        totalPoints: updatedProfile?.points || 0,
        transactionsAdded: sampleTransactions.length,
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});
