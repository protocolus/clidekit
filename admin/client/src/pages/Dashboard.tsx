import { useEffect, useState } from 'react';
import api from '../utils/api';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [componentsRes, pluginsRes, publishRes] = await Promise.all([
        api.get('/components'),
        api.get('/plugins'),
        api.get('/publish/history?limit=5'),
      ]);

      const components = componentsRes.data.components;
      const plugins = pluginsRes.data.plugins;
      const history = publishRes.data.history;

      const typeCounts: any = {};
      components.forEach((c: any) => {
        typeCounts[c.type] = (typeCounts[c.type] || 0) + 1;
      });

      setStats({
        totalComponents: components.length,
        totalPlugins: plugins.length,
        publishedComponents: components.filter((c: any) => c.status === 'published').length,
        draftComponents: components.filter((c: any) => c.status === 'draft').length,
        typeCounts,
        recentPublishes: history || [],
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div className="px-4 sm:px-0">
      <h2 className="text-2xl font-bold mb-6">Dashboard</h2>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="text-sm font-medium text-gray-500 truncate">Total Components</div>
            <div className="mt-1 text-3xl font-semibold text-gray-900">{stats?.totalComponents || 0}</div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="text-sm font-medium text-gray-500 truncate">Total Plugins</div>
            <div className="mt-1 text-3xl font-semibold text-gray-900">{stats?.totalPlugins || 0}</div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="text-sm font-medium text-gray-500 truncate">Published</div>
            <div className="mt-1 text-3xl font-semibold text-green-600">{stats?.publishedComponents || 0}</div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="text-sm font-medium text-gray-500 truncate">Drafts</div>
            <div className="mt-1 text-3xl font-semibold text-yellow-600">{stats?.draftComponents || 0}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium mb-4">Components by Type</h3>
          <div className="space-y-2">
            {Object.entries(stats?.typeCounts || {}).map(([type, count]: [string, any]) => (
              <div key={type} className="flex justify-between items-center">
                <span className="text-gray-700 capitalize">{type}s</span>
                <span className="text-gray-900 font-semibold">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium mb-4">Recent Publishes</h3>
          <div className="space-y-2">
            {stats?.recentPublishes.length === 0 ? (
              <p className="text-gray-500 text-sm">No publishes yet</p>
            ) : (
              stats?.recentPublishes.map((publish: any) => (
                <div key={publish.id} className="text-sm border-b pb-2">
                  <div className="flex justify-between">
                    <span className={`font-medium ${publish.status === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                      {publish.status}
                    </span>
                    <span className="text-gray-500">{new Date(publish.published_at).toLocaleDateString()}</span>
                  </div>
                  <div className="text-gray-600 mt-1">
                    {publish.plugins_count} plugins, {publish.components_count} components
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
