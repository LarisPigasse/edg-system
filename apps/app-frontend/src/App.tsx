// src/App.tsx
import React, { useEffect, useMemo, useState, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';

import { EdgConfigProvider, MainLayout, MobileMenu, ToastProvider, ErrorBoundary, initializeFromStorage } from '@edg/ui';
import {
  initializeAuth,
  LoginPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  ChangePasswordPage,
  ProfilePage,
  PrivateRoute,
  UserMenu,
  useAuth,
  useEdgUser,
  SessioneTerminataPage,
  AssistenzaIngressoPage,
  AssistenzaTerminataPage,
  AssistenzaBar,
} from '@edg/auth';

import store from './app/store';
import { EDG_CONFIG, MODULE_MANIFESTS, ROUTES, getModules } from './config';
import { MyModulesProvider, ModuleRoutes, canOpenModule, useMyModules } from './core/modules';
import { NotificationSourcesProvider, useModuleNotifications, type ActiveNotificationSource } from './core/notifications';
import { useVociMenuAssistenza } from './core/assistenza';
import { useVociMenuAttivita } from './core/attivita';
import { useVociMenuPersone } from './core/persone';
import { GRUPPO_PIATTAFORMA, GuidaContestuale, GuidaProvider, NOME_PIATTAFORMA, caricaGuidaPiattaforma, useVociMenuGuida, type FonteGuida } from './core/guida';
import { moduleImages } from './assets/moduli';
import { Dashboard } from './pages';

const NotFound = lazy(() => import('./pages/NotFound'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const SupportPage = lazy(() => import('./pages/SupportPage'));
const NotificationsPage = lazy(() => import('./core/notifications/pages/NotificationsPage'));
const AccessiAssistenzaPage = lazy(() => import('./core/assistenza/pages/AccessiAssistenzaPage'));
const AttivitaPage = lazy(() => import('./core/attivita/pages/AttivitaPage'));
const GuidaPage = lazy(() => import('./core/guida/pages/GuidaPage'));
const PersonePage = lazy(() => import('./core/persone/pages/PersonePage'));

/** Menu utente: la guida e le voci della piattaforma che dipendono dai permessi (AA5, ADR133, ADR135, ADR136) */
const MenuUtente: React.FC = () => {
  const guida = useVociMenuGuida();
  const persone = useVociMenuPersone();
  const attivita = useVociMenuAttivita();
  const assistenza = useVociMenuAssistenza();
  return <UserMenu items={[...guida, ...persone, ...attivita, ...assistenza]} />;
};


/** Inizializza tema e sessione una volta sola all'avvio. */
const AppInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    store.dispatch(initializeFromStorage());
    store.dispatch(initializeAuth());
  }, []);

  return <>{children}</>;
};

/**
 * Ricalcola il menu dai moduli che l'utente può aprire (JWT + permessi) e dal
 * catalogo (titolo del modulo nell'header). Un solo punto di collegamento fra
 * autenticazione, moduli e configurazione del design system.
 */
const AppConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, hasModule, hasPermission, permissions } = useAuth();
  const { byKey } = useMyModules();
  // L'utente collegato per l'header: nome e tenant (ADR081)
  const user = useEdgUser();
  // Campanella: gli avvisi dei moduli che l'utente può aprire (ADR091)
  const sorgenti = useMemo<ActiveNotificationSource[]>(
    () =>
      isAuthenticated
        ? MODULE_MANIFESTS.filter(m => m.notifications && canOpenModule(m.key, { hasModule, permissions })).map(m => ({
            key: m.key,
            name: byKey.get(m.key)?.name ?? m.name,
            source: m.notifications!,
          }))
        : [],
    [isAuthenticated, hasModule, permissions, byKey]
  );
  const notifications = useModuleNotifications(sorgenti);
  // Guida (ADR135): la piattaforma, poi i moduli che l'utente può aprire; il "?" dell'header apre il pannello
  const fontiGuida = useMemo<FonteGuida[]>(
    () => [
      { key: GRUPPO_PIATTAFORMA, nome: NOME_PIATTAFORMA, basePath: '', carica: caricaGuidaPiattaforma },
      ...MODULE_MANIFESTS.filter(m => m.guida && canOpenModule(m.key, { hasModule, permissions })).map(m => ({
        key: m.key,
        nome: byKey.get(m.key)?.name ?? m.name,
        basePath: m.basePath,
        carica: m.guida!,
      })),
    ],
    [hasModule, permissions, byKey]
  );
  const [guidaAperta, setGuidaAperta] = useState(false);
  const help = useMemo(() => (isAuthenticated ? { onOpen: () => setGuidaAperta(true) } : null), [isAuthenticated]);
  const config = useMemo(
    () => ({
      ...EDG_CONFIG,
      modules: getModules({ hasModule, hasPermission, permissions, myModules: byKey, images: moduleImages }),
      user,
      notifications,
      help,
    }),
    [hasModule, hasPermission, permissions, byKey, user, notifications, help]
  );
  // Le sorgenti attive anche per le pagine degli avvisi, con "rileggi la campanella" (B8d-1 bis)
  return (
    <EdgConfigProvider config={config}>
      <NotificationSourcesProvider sources={sorgenti} refresh={notifications?.onOpen}>
        <GuidaProvider fonti={fontiGuida} pannelloAperto={guidaAperta} onPannello={setGuidaAperta}>
          {children}
        </GuidaProvider>
      </NotificationSourcesProvider>
    </EdgConfigProvider>
  );
};

const PageLoadingFallback: React.FC = () => (
  <div className='flex items-center justify-center min-h-[60vh]'>
    <div className='text-center space-y-4'>
      <div className='inline-flex items-center justify-center'>
        <div className='w-12 h-12 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin' />
      </div>
      <p className='text-text-secondary text-sm'>Caricamento pagina...</p>
    </div>
  </div>
);

const handleError = (error: Error, errorInfo: React.ErrorInfo) => {
  console.error('Application error:', error.message);
  if (import.meta.env.DEV && errorInfo.componentStack) {
    console.error('Component Stack:', errorInfo.componentStack);
  }
};

const App: React.FC = () => {
  return (
    <ErrorBoundary onError={handleError}>
      <ToastProvider>
        <Provider store={store}>
          {/* Moduli dell'utente, poi la configurazione del design system che ne dipende */}
          <MyModulesProvider>
            <AppConfigProvider>
              <AppInitializer>
                <Router>
                  <Suspense fallback={<PageLoadingFallback />}>
                    <Routes>
                      {/* Pagine pubbliche, fuori dal layout */}
                      <Route path={ROUTES.LOGIN} element={<LoginPage />} />
                      <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
                      <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
                      <Route path={ROUTES.SESSION_ENDED} element={<SessioneTerminataPage />} />
                      {/* Accesso assistito (ADR085): ingresso dal codice di EDG Pro e fine */}
                      <Route path={ROUTES.ASSISTENZA} element={<AssistenzaIngressoPage destinazione={ROUTES.HOME} />} />
                      <Route path={ROUTES.ASSISTENZA_TERMINATA} element={<AssistenzaTerminataPage />} />
                      {/* Pagine pubbliche dei moduli, aperte da un'email (ADR098) */}
                      {MODULE_MANIFESTS.flatMap(manifest =>
                        (manifest.publicPages ?? []).map(({ path, component: Pagina }) => (
                          <Route key={`${manifest.key}:${path}`} path={`${manifest.basePath}/${path}`} element={<Pagina />} />
                        ))
                      )}

                      {/* Tutto il resto dentro il layout */}
                      <Route
                        path='*'
                        element={
                          <div className='App'>
                            {/* La barra dell'accesso assistito si mostra solo nella scheda assistita */}
                            <MainLayout banner={<AssistenzaBar />}>
                              <Routes>
                                <Route
                                  path={ROUTES.HOME}
                                  element={
                                    <PrivateRoute>
                                      <Dashboard />
                                    </PrivateRoute>
                                  }
                                />
                                {/* Un ramo per modulo: le sue pagine stanno nel manifest */}
                                {MODULE_MANIFESTS.map(manifest => (
                                  <Route
                                    key={manifest.key}
                                    path={`${manifest.basePath}/*`}
                                    element={
                                      <PrivateRoute>
                                        <ModuleRoutes manifest={manifest} homePath={ROUTES.HOME} />
                                      </PrivateRoute>
                                    }
                                  />
                                ))}
                                <Route
                                  path={ROUTES.CHANGE_PASSWORD}
                                  element={
                                    <PrivateRoute>
                                      <ChangePasswordPage />
                                    </PrivateRoute>
                                  }
                                />
                                <Route
                                  path={ROUTES.PROFILE}
                                  element={
                                    <PrivateRoute>
                                      <ProfilePage />
                                    </PrivateRoute>
                                  }
                                />
                                <Route
                                  path={ROUTES.NOTIFICATIONS}
                                  element={
                                    <PrivateRoute>
                                      <NotificationsPage />
                                    </PrivateRoute>
                                  }
                                />
                                <Route
                                  path={ROUTES.ACCESSI_ASSISTENZA}
                                  element={
                                    <PrivateRoute>
                                      <AccessiAssistenzaPage />
                                    </PrivateRoute>
                                  }
                                />
                                <Route
                                  path={ROUTES.ATTIVITA}
                                  element={
                                    <PrivateRoute>
                                      <AttivitaPage />
                                    </PrivateRoute>
                                  }
                                />
                                <Route
                                  path={ROUTES.PERSONE}
                                  element={
                                    <PrivateRoute>
                                      <PersonePage />
                                    </PrivateRoute>
                                  }
                                />
                                <Route
                                  path={ROUTES.GUIDA}
                                  element={
                                    <PrivateRoute>
                                      <GuidaPage />
                                    </PrivateRoute>
                                  }
                                />
                                <Route
                                  path={`${ROUTES.GUIDA}/:gruppo/:capitolo`}
                                  element={
                                    <PrivateRoute>
                                      <GuidaPage />
                                    </PrivateRoute>
                                  }
                                />
                                <Route
                                  path={ROUTES.TERMS}
                                  element={
                                    <PrivateRoute>
                                      <TermsPage />
                                    </PrivateRoute>
                                  }
                                />
                                <Route
                                  path={ROUTES.SUPPORT}
                                  element={
                                    <PrivateRoute>
                                      <SupportPage />
                                    </PrivateRoute>
                                  }
                                />
                                <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
                                <Route path='*' element={<NotFound />} />
                              </Routes>
                            </MainLayout>

                            <MenuUtente />
                            <MobileMenu />
                            {/* Il pannello del "?" dell'header (ADR135) */}
                            <GuidaContestuale />
                          </div>
                        }
                      />
                    </Routes>
                  </Suspense>
                </Router>
              </AppInitializer>
            </AppConfigProvider>
          </MyModulesProvider>
        </Provider>
      </ToastProvider>
    </ErrorBoundary>
  );
};

export default App;
