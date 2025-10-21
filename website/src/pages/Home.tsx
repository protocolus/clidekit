import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  const [marketplace, setMarketplace] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadMarketplace();
  }, []);

  const loadMarketplace = async () => {
    try {
      // In production, this would fetch from the generated marketplace.json
      // For now, we'll use a placeholder
      const response = await fetch('/repo/.claude-plugin/marketplace.json');
      const data = await response.json();
      setMarketplace(data);
    } catch (error) {
      console.error('Failed to load marketplace:', error);
      // Set placeholder data
      setMarketplace({ name: 'clidekit', plugins: [], metadata: { description: 'Curated Claude Code marketplace' } });
    } finally {
      setLoading(false);
    }
  };

  const filteredPlugins = marketplace?.plugins?.filter((plugin: any) =>
    search ? plugin.name.toLowerCase().includes(search.toLowerCase()) || plugin.description?.toLowerCase().includes(search.toLowerCase()) : true
  ) || [];

  const getPluginComponentCount = (plugin: any) => {
    let count = 0;
    if (plugin.agents) count += plugin.agents.length;
    if (plugin.commands) count += plugin.commands.length;
    if (plugin.mcpServers) count += plugin.mcpServers.length;
    if (plugin.hooks) count += plugin.hooks.length;
    if (plugin.settings) count += plugin.settings.length;
    if (plugin.skills) count += plugin.skills.length;
    return count;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Clidekit</h1>
          <p className="mt-1 text-gray-600">{marketplace?.metadata?.description || 'Claude Code Marketplace'}</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-3">How to Install</h2>
          <div className="bg-white rounded p-4 font-mono text-sm">
            <div className="mb-2"># In Claude Code, add this marketplace:</div>
            <div className="text-blue-600">/plugin marketplace add protocolus/clidekit</div>
            <div className="mt-4 mb-2"># Then browse and install plugins:</div>
            <div className="text-blue-600">/plugin</div>
          </div>
        </div>

        <div className="mb-6">
          <input
            type="text"
            placeholder="Search plugins..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="text-gray-600">Loading plugins...</div>
          </div>
        ) : (
          <>
            {filteredPlugins.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                {search ? 'No plugins found matching your search' : 'No plugins available yet'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPlugins.map((plugin: any) => (
                  <Link
                    key={plugin.name}
                    to={`/plugin/${plugin.name}`}
                    className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6"
                  >
                    <h3 className="text-xl font-semibold mb-2">{plugin.name}</h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{plugin.description}</p>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {plugin.keywords?.slice(0, 3).map((keyword: string) => (
                        <span key={keyword} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                          {keyword}
                        </span>
                      ))}
                    </div>

                    <div className="border-t pt-4 text-sm text-gray-600">
                      <div className="flex justify-between">
                        <span>{getPluginComponentCount(plugin)} components</span>
                        <span className="text-blue-600">View details →</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-gray-600 text-sm">
          <p>Powered by Clidekit • Curated Claude Code Marketplace</p>
        </div>
      </footer>
    </div>
  );
}
