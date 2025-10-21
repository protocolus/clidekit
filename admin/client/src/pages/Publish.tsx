import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function Publish() {
  const [publishing, setPublishing] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [historyRes, componentsRes, pluginsRes] = await Promise.all([
        api.get('/publish/history'),
        api.get('/components?status=published'),
        api.get('/plugins'),
      ]);

      setHistory(historyRes.data.history || []);
      setStats({
        components: componentsRes.data.components.length,
        plugins: pluginsRes.data.plugins.filter((p: any) => p.status === 'published').length,
      });
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handlePublish = async () => {
    if (!confirm('This will generate marketplace.json and push to GitHub. Continue?')) {
      return;
    }

    setPublishing(true);

    try {
      const { data } = await api.post('/publish/generate');
      alert(`Successfully published! ${data.plugins} plugins, ${data.components} components`);
      loadData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Publish failed');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="px-4 sm:px-0">
      <h2 className="text-2xl font-bold mb-6">Publish to GitHub</h2>

      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h3 className="text-lg font-medium mb-4">Current Status</h3>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="border rounded-lg p-4">
            <div className="text-3xl font-bold text-blue-600">{stats?.plugins || 0}</div>
            <div className="text-gray-600">Published Plugins</div>
          </div>
          <div className="border rounded-lg p-4">
            <div className="text-3xl font-bold text-green-600">{stats?.components || 0}</div>
            <div className="text-gray-600">Published Components</div>
          </div>
        </div>

        <button
          onClick={handlePublish}
          disabled={publishing}
          className="w-full bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 disabled:opacity-50 font-medium"
        >
          {publishing ? 'Publishing...' : 'Generate & Push to GitHub'}
        </button>

        <div className="mt-4 text-sm text-gray-600 space-y-1">
          <p>✓ Generates .claude-plugin/marketplace.json</p>
          <p>✓ Creates all component files in components/</p>
          <p>✓ Commits changes to git</p>
          <p>✓ Pushes to protocolus/clidekit</p>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium mb-4">Publish History</h3>

        {history.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No publishes yet</p>
        ) : (
          <div className="space-y-3">
            {history.map((item) => (
              <div key={item.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      item.status === 'success'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {item.status}
                  </span>
                  <span className="text-sm text-gray-500">
                    {new Date(item.published_at).toLocaleString()}
                  </span>
                </div>

                <div className="text-sm text-gray-600 mb-2">{item.commit_message}</div>

                {item.status === 'success' ? (
                  <div className="text-sm text-gray-500">
                    {item.plugins_count} plugins, {item.components_count} components
                  </div>
                ) : (
                  <div className="text-sm text-red-600 mt-2">{item.error_log}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
