import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Gift, Plus, Edit2, Trash2 } from 'lucide-react';

interface Reward {
  id: string;
  title: string;
  description: string;
  points_required: number;
  value: number;
  icon_name: string;
  is_active: boolean;
  stock_quantity: number;
}

export default function RewardsView() {
  const { userRole } = useAuth();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingReward, setEditingReward] = useState<Reward | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    points_required: 0,
    value: 0,
    icon_name: 'gift',
    stock_quantity: -1,
  });

  useEffect(() => {
    fetchRewards();
  }, [userRole]);

  async function fetchRewards() {
    if (!userRole?.tenant_id) return;

    try {
      const { data, error } = await supabase
        .from('rewards')
        .select('*')
        .eq('tenant_id', userRole.tenant_id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRewards(data || []);
    } catch (error) {
      console.error('Error fetching rewards:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      if (editingReward) {
        const { error } = await supabase
          .from('rewards')
          .update(formData)
          .eq('id', editingReward.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('rewards')
          .insert({
            ...formData,
            tenant_id: userRole?.tenant_id,
          });

        if (error) throw error;
      }

      setShowModal(false);
      setEditingReward(null);
      setFormData({
        title: '',
        description: '',
        points_required: 0,
        value: 0,
        icon_name: 'gift',
        stock_quantity: -1,
      });
      fetchRewards();
    } catch (error) {
      console.error('Error saving reward:', error);
      alert('Failed to save reward');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this reward?')) return;

    try {
      const { error } = await supabase.from('rewards').delete().eq('id', id);

      if (error) throw error;
      fetchRewards();
    } catch (error) {
      console.error('Error deleting reward:', error);
      alert('Failed to delete reward');
    }
  }

  function openEditModal(reward: Reward) {
    setEditingReward(reward);
    setFormData({
      title: reward.title,
      description: reward.description,
      points_required: reward.points_required,
      value: reward.value,
      icon_name: reward.icon_name,
      stock_quantity: reward.stock_quantity,
    });
    setShowModal(true);
  }

  if (loading) {
    return <div style={styles.loading}>Loading rewards...</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Rewards</h2>
          <p style={styles.subtitle}>Create and manage your loyalty rewards</p>
        </div>
        <button onClick={() => setShowModal(true)} style={styles.addButton}>
          <Plus size={20} />
          <span>Add Reward</span>
        </button>
      </div>

      <div style={styles.grid}>
        {rewards.map((reward) => (
          <div key={reward.id} style={styles.card}>
            <div style={styles.cardHeader}>
              <Gift size={32} color="#007AFF" />
              <div style={styles.cardActions}>
                <button onClick={() => openEditModal(reward)} style={styles.iconButton}>
                  <Edit2 size={18} />
                </button>
                <button onClick={() => handleDelete(reward.id)} style={styles.iconButton}>
                  <Trash2 size={18} color="#FF3B30" />
                </button>
              </div>
            </div>

            <h3 style={styles.cardTitle}>{reward.title}</h3>
            <p style={styles.cardDescription}>{reward.description}</p>

            <div style={styles.cardFooter}>
              <div style={styles.pointsBadge}>
                <span style={styles.pointsValue}>{reward.points_required}</span>
                <span style={styles.pointsLabel}>points</span>
              </div>
              <div style={styles.valueBadge}>${reward.value.toFixed(2)}</div>
            </div>

            {reward.stock_quantity >= 0 && (
              <div style={styles.stockBadge}>
                Stock: {reward.stock_quantity}
              </div>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>
              {editingReward ? 'Edit Reward' : 'Create New Reward'}
            </h3>

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Reward Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  style={styles.input}
                  placeholder="Free Coffee"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{ ...styles.input, minHeight: '80px', resize: 'vertical' }}
                  placeholder="Get a free coffee of any size"
                  required
                />
              </div>

              <div style={styles.inputRow}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Points Required</label>
                  <input
                    type="number"
                    value={formData.points_required}
                    onChange={(e) =>
                      setFormData({ ...formData, points_required: parseInt(e.target.value) })
                    }
                    style={styles.input}
                    required
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Value ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: parseFloat(e.target.value) })}
                    style={styles.input}
                    required
                  />
                </div>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Stock Quantity (-1 for unlimited)</label>
                <input
                  type="number"
                  value={formData.stock_quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, stock_quantity: parseInt(e.target.value) })
                  }
                  style={styles.input}
                />
              </div>

              <div style={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={styles.cancelButton}
                >
                  Cancel
                </button>
                <button type="submit" style={styles.saveButton}>
                  {editingReward ? 'Update' : 'Create'} Reward
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '0',
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '16px',
    color: '#6e6e73',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '32px',
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1d1d1f',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '16px',
    color: '#6e6e73',
  },
  addButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 24px',
    background: '#007AFF',
    color: 'white',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: '600',
    transition: 'all 0.2s',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
  },
  card: {
    background: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
    position: 'relative',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  cardActions: {
    display: 'flex',
    gap: '8px',
  },
  iconButton: {
    padding: '8px',
    background: '#f5f5f7',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
  },
  cardTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1d1d1f',
    marginBottom: '8px',
  },
  cardDescription: {
    fontSize: '14px',
    color: '#6e6e73',
    lineHeight: '1.5',
    marginBottom: '16px',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pointsBadge: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '4px',
  },
  pointsValue: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#007AFF',
  },
  pointsLabel: {
    fontSize: '14px',
    color: '#6e6e73',
  },
  valueBadge: {
    padding: '8px 16px',
    background: '#34C759',
    color: 'white',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
  },
  stockBadge: {
    marginTop: '12px',
    padding: '6px 12px',
    background: '#f5f5f7',
    borderRadius: '6px',
    fontSize: '13px',
    color: '#6e6e73',
    textAlign: 'center',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    background: 'white',
    borderRadius: '16px',
    padding: '32px',
    width: '90%',
    maxWidth: '500px',
    maxHeight: '90vh',
    overflow: 'auto',
  },
  modalTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1d1d1f',
    marginBottom: '24px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  inputRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1d1d1f',
  },
  input: {
    padding: '12px 16px',
    fontSize: '15px',
    border: '1.5px solid #d2d2d7',
    borderRadius: '10px',
    fontFamily: 'inherit',
  },
  modalActions: {
    display: 'flex',
    gap: '12px',
    marginTop: '8px',
  },
  cancelButton: {
    flex: 1,
    padding: '14px',
    fontSize: '16px',
    fontWeight: '600',
    color: '#1d1d1f',
    background: '#f5f5f7',
    borderRadius: '10px',
  },
  saveButton: {
    flex: 1,
    padding: '14px',
    fontSize: '16px',
    fontWeight: '600',
    color: 'white',
    background: '#007AFF',
    borderRadius: '10px',
  },
};
