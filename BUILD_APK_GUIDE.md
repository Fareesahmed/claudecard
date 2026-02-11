# Building APK with EAS Build

This guide will help you build an Android APK file for your LoyaleCard app using Expo's EAS Build service.

## Prerequisites

- Node.js and npm installed
- An Expo account (free account works fine)

## Step-by-Step Instructions

### 1. Install EAS CLI

```bash
npm install -g eas-cli
```

### 2. Login to Expo

```bash
eas login
```

You'll be prompted to enter your Expo username and password. If you don't have an account, create one at https://expo.dev

### 3. Configure Your Project (First Time Only)

```bash
eas build:configure
```

This will link your project to your Expo account. The configuration file `eas.json` has already been created for you.

### 4. Build the APK

```bash
eas build --platform android --profile preview
```

This command will:
- Upload your project to EAS Build servers
- Build an APK file in the cloud
- Provide you with a download link when complete

**Build time:** Usually takes 5-10 minutes

### 5. Download and Install

Once the build completes, you'll see a link like:
```
✔ Build finished
https://expo.dev/accounts/[your-account]/projects/loyalecard/builds/[build-id]
```

- Click the link to download the APK file
- Transfer it to your Android device
- Enable "Install from Unknown Sources" in your Android settings
- Tap the APK file to install

## Build Profiles

The project has three build profiles configured in `eas.json`:

### 1. **preview** (APK - Recommended for Testing)
```bash
eas build --platform android --profile preview
```
- Builds an APK file (easy to install and share)
- For internal testing and distribution
- Can be installed directly on devices

### 2. **production** (AAB - For Play Store)
```bash
eas build --platform android --profile production
```
- Builds an Android App Bundle (AAB)
- Required for Google Play Store submission
- Smaller download size for users

### 3. **development** (Development Build)
```bash
eas build --platform android --profile development
```
- Includes development tools
- For debugging and development

## Checking Build Status

View all your builds at:
```bash
eas build:list
```

Or visit: https://expo.dev/accounts/[your-account]/projects/loyalecard/builds

## Environment Variables

Your Supabase environment variables from `.env` will be automatically included in the build. Make sure they are present before building:

```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

## Troubleshooting

### Build Failed?
- Check the build logs in the Expo dashboard
- Ensure all dependencies are compatible
- Verify your app.json configuration is correct

### APK Won't Install?
- Enable "Install from Unknown Sources" on your Android device
- Make sure you have enough storage space
- Try uninstalling any previous versions first

## Next Steps

After successfully building and testing your APK:

1. **For Testing:** Share the APK file with testers
2. **For Production:** Use `eas build --profile production` to create an AAB file
3. **For Play Store:** Submit the AAB file to Google Play Console

## Useful Commands

```bash
# View build status
eas build:list

# Cancel a build
eas build:cancel

# View project info
eas project:info

# Update credentials
eas credentials
```

## More Information

- EAS Build Documentation: https://docs.expo.dev/build/introduction/
- Expo Documentation: https://docs.expo.dev/
- EAS Build Pricing: https://expo.dev/pricing (free tier available)

---

**Note:** The free tier of EAS Build includes limited build minutes per month. Check https://expo.dev/pricing for current limits.
