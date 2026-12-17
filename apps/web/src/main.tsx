import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider, useNavigation } from 'react-router';
import { Shell } from './shell';
import { Home } from './home';
import { PreferencesProvider } from './preferences';
import { Loading, RouteError } from './ui';
import './style.css';

function Root() {
  const navigation = useNavigation();
  return <>{navigation.state === 'loading' && <div className="route-progress"><Loading /></div>}<Shell /></>;
}

const router = createBrowserRouter([{
  Component: Root,
  ErrorBoundary: RouteError,
  HydrateFallback: Loading,
  children: [{
    ErrorBoundary: RouteError,
    children: [
      { index: true, Component: Home },
      { path: 'join', lazy: async () => ({ Component: (await import('./pages')).Join }) },
      { path: 'play', lazy: async () => {
        const { Availability } = await import('./pages');
        return { Component: () => <Availability title="playTitle" copy="playCopy" /> };
      } },
      { path: 'host', lazy: async () => {
        const { Availability } = await import('./pages');
        return { Component: () => <Availability title="host" copy="hostCopy" /> };
      } },
      { path: 'create', lazy: async () => {
        const { Availability } = await import('./pages');
        return { Component: () => <Availability title="create" copy="createCopy" /> };
      } },
      { path: 'discover', lazy: async () => {
        const { Availability } = await import('./pages');
        return { Component: () => <Availability title="discover" copy="discoverCopy" showTopics /> };
      } },
      { path: 'settings', lazy: async () => ({ Component: (await import('./pages')).Settings }) },
      { path: 'login', lazy: async () => {
        const { Login, loginLoader } = await import('./account');
        return { Component: Login, loader: loginLoader };
      } },
      { path: 'profile', lazy: async () => {
        const { Profile, profileLoader } = await import('./account');
        return { Component: Profile, loader: profileLoader };
      } },
      { path: '*', lazy: async () => ({ Component: (await import('./pages')).Missing }) },
    ],
  }],
}]);

createRoot(document.getElementById('root')!).render(
  <PreferencesProvider><RouterProvider router={router} /></PreferencesProvider>,
);
