import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Finance from './pages/Finance';
import Health from './pages/Health';
import Mental from './pages/Mental';
import Spiritual from './pages/Spiritual';
import Goals from './pages/Goals';
import Layout from './components/Layout/Layout';

function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={
        <PrivateRoute>
          <Layout>
            <Home />
          </Layout>
        </PrivateRoute>
      } />
      <Route path="/finance" element={
        <PrivateRoute>
          <Layout>
            <Finance />
          </Layout>
        </PrivateRoute>
      } />
      <Route path="/health" element={
        <PrivateRoute>
          <Layout>
            <Health />
          </Layout>
        </PrivateRoute>
      } />
      <Route path="/mental" element={
        <PrivateRoute>
          <Layout>
            <Mental />
          </Layout>
        </PrivateRoute>
      } />
      <Route path="/spiritual" element={
        <PrivateRoute>
          <Layout>
            <Spiritual />
          </Layout>
        </PrivateRoute>
      } />
      <Route path="/goals" element={
        <PrivateRoute>
          <Layout>
            <Goals />
          </Layout>
        </PrivateRoute>
      } />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
