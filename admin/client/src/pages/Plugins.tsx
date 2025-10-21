import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import PluginModal from '../components/PluginModal';

export default function Plugins() {
  const [plugins, setPlugins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlugin, setEditingPlugin] = useState<any>(null);

  useEffect(() => {
    loadPlugins();
  }, []);

  const loadPlugins = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/plugins');
      setPlugins(data.plugins);
    } catch (error) {
      console.error('Failed to load plugins:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this plugin?')) return;

    try {
      await api.delete(`/plugins/${id}`);
      loadPlugins();
    } catch (error) {
      console.error('Failed to delete:', error);
      alert('Failed to delete plugin');
    }
  };

  const getComponentCount = (plugin: any) => {
    return plugin.componentCounts?.reduce((sum: number, c: any) => sum + c.count, 0) || 0;
  };

  return (
    <div className="px-4 sm:px-0">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Plugins</h2>
        <button
          onClick={() => {
            setEditingPlugin(null);
            setModalOpen(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Create Plugin
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plugins.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">No plugins yet</div>
          ) : (
            plugins.map((plugin) => (
              <div key={plugin.id} className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-2">{plugin.display_name || plugin.name}</h3>
                <p className="text-gray-600 text-sm mb-4">{plugin.description || 'No description'}</p>

                <div className="border-t pt-4 mb-4">
                  <div className="text-sm text-gray-600 mb-2">
                    <strong>Components:</strong> {getComponentCount(plugin)}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {plugin.componentCounts?.map((c: any) => (
                      <span key={c.type} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded capitalize">
                        {c.count} {c.type}
                        {c.count !== 1 ? 's' : ''}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-xs text-gray-500 mb-4">
                  <div>Version: {plugin.version}</div>
                  <div>License: {plugin.license}</div>
                </div>

                <div className="flex justify-end space-x-2">
                  <button
                    onClick={() => {
                      setEditingPlugin(plugin);
                      setModalOpen(true);
                    }}
                    className="text-blue-600 hover:text-blue-900 text-sm"
                  >
                    Edit
                  </button>
                  <button onClick={() => handleDelete(plugin.id)} className="text-red-600 hover:text-red-900 text-sm">
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {modalOpen && (
        <PluginModal
          plugin={editingPlugin}
          onClose={() => {
            setModalOpen(false);
            setEditingPlugin(null);
          }}
          onSave={() => {
            setModalOpen(false);
            setEditingPlugin(null);
            loadPlugins();
          }}
        />
      )}
    </div>
  );
}
