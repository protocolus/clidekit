import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/auth';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Components from './pages/Components';
import Plugins from './pages/Plugins';
import Import from './pages/Import';
import Publish from './pages/Publish';
import Layout from './components/Layout';

function App() {
  const { token } = useAuthStore();

  if (!token) {
    return <Login />;
  }

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/components" element={<Components />} />
          <Route path="/plugins" element={<Plugins />} />
          <Route path="/import" element={<Import />} />
          <Route path="/publish" element={<Publish />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
