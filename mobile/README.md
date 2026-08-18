# TaskFlow mobile

The TaskFlow Android client is built with React Native CLI, TypeScript, Redux
Toolkit, React Navigation, and Axios. It intentionally does not use Expo.

## Structure

- `src/screens`: authentication, dashboard, and task editor screens
- `src/components`: reusable presentation and form components
- `src/store`: typed Redux authentication and task state
- `src/services`: API client and persistent AsyncStorage helpers
- `src/utils`: date, ranking, and validation logic
- `src/theme`: shared colors, spacing, radius, and shadow tokens
- `__tests__`: reducer and utility unit tests
- `e2e/android`: release-APK device lifecycle test

## Development

From the repository root:

```powershell
npm.cmd --prefix mobile install
npm.cmd run mobile:start
```

In a second terminal:

```powershell
npm.cmd run android
```

The emulator default is `http://10.0.2.2:4000/api`. A USB-connected phone can
use `http://127.0.0.1:4000/api` after running `adb reverse tcp:4000 tcp:4000`.
The in-app API connection dialog can test and persist either address.

## Production API

After Railway generates its HTTPS domain, replace
`YOUR_RAILWAY_PUBLIC_DOMAIN` in `src/config/constants.ts`. A fresh evaluator
installation will then use the public API automatically. Never place Atlas or
Railway secrets in the mobile application; it only needs the public API URL.

## Quality and release

```powershell
npm.cmd --prefix mobile run typecheck
npm.cmd --prefix mobile run lint
npm.cmd --prefix mobile test
npm.cmd run apk
```

Release JavaScript and image assets are bundled inside the APK, so Metro is not
needed when an evaluator installs the release build.
