import React from 'react';
import { Toaster } from 'react-hot-toast';
import { Layout } from './components/Layout';
import { ISSMap } from './components/ISSMap';
import { ISSStats } from './components/ISSStats';
import { NewsFeed } from './components/NewsFeed';
import { SpeedChart, NewsChart } from './components/Charts';
import { Chatbot } from './components/Chatbot';
import { useISS } from './hooks/useISS';
import { useNews } from './hooks/useNews';

function App() {
  const { 
    issData, 
    trajectory, 
    speedHistory, 
    astronauts, 
    locationName, 
    refetch: refetchISS 
  } = useISS();
  
  const { articles } = useNews('general');

  return (
    <Layout>
      <Toaster position="top-right" />
      
      <div className="space-y-6">
        {/* Top Section: Stats */}
        <ISSStats 
          issData={issData} 
          astronauts={astronauts} 
          locationName={locationName} 
          refetch={refetchISS} 
        />

        {/* Middle Section: Map and News */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 flex flex-col space-y-6">
            <ISSMap issData={issData} trajectory={trajectory} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SpeedChart data={speedHistory} />
              <NewsChart articles={articles} />
            </div>
          </div>
          
          <div className="lg:col-span-1 h-full min-h-[600px] lg:min-h-0">
            <NewsFeed />
          </div>
        </div>
      </div>

      <Chatbot 
        issData={issData} 
        astronauts={astronauts} 
        articles={articles} 
        locationName={locationName} 
      />
    </Layout>
  );
}

export default App;
