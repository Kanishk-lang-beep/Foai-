import React from 'react';
import { Compass, Users, MapPin, Gauge } from 'lucide-react';

export const ISSStats = ({ issData, astronauts, locationName, refetch }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div className="bg-surface p-5 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 flex flex-col justify-between hover:shadow-md transition-shadow">
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
            <MapPin className="text-blue-600 dark:text-blue-400 w-5 h-5" />
          </div>
          <h3 className="text-sm font-medium text-textMuted uppercase tracking-wider">Current Location</h3>
        </div>
        <div>
          <p className="text-xl font-bold text-textMain line-clamp-1" title={locationName}>
            {locationName}
          </p>
          <div className="text-xs text-textMuted mt-1 flex justify-between">
            <span>Lat: {issData ? issData.lat.toFixed(4) : '--'}</span>
            <span>Lon: {issData ? issData.lon.toFixed(4) : '--'}</span>
          </div>
        </div>
      </div>

      <div className="bg-surface p-5 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 flex flex-col justify-between hover:shadow-md transition-shadow">
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
            <Gauge className="text-green-600 dark:text-green-400 w-5 h-5" />
          </div>
          <h3 className="text-sm font-medium text-textMuted uppercase tracking-wider">Orbital Speed</h3>
        </div>
        <div>
          <p className="text-3xl font-bold text-textMain">
            {issData?.speed ? Math.round(issData.speed).toLocaleString() : '--'}
            <span className="text-sm font-normal text-textMuted ml-1">km/h</span>
          </p>
        </div>
      </div>

      <div className="bg-surface p-5 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 flex flex-col justify-between hover:shadow-md transition-shadow">
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
            <Users className="text-purple-600 dark:text-purple-400 w-5 h-5" />
          </div>
          <h3 className="text-sm font-medium text-textMuted uppercase tracking-wider">Crew on Board</h3>
        </div>
        <div>
          <p className="text-3xl font-bold text-textMain">
            {astronauts?.number || 0}
          </p>
          <p className="text-xs text-textMuted mt-1 line-clamp-1">
            {astronauts?.people?.map(p => p.name).join(', ') || 'Loading...'}
          </p>
        </div>
      </div>

      <div className="bg-surface p-5 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 flex flex-col justify-center items-center hover:shadow-md transition-shadow">
         <button 
          onClick={refetch}
          className="flex flex-col items-center justify-center w-full h-full text-primary hover:text-blue-600 dark:hover:text-blue-400 transition-colors group"
        >
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-full group-hover:scale-110 transition-transform mb-2">
             <Compass className="w-6 h-6 animate-spin-slow" />
          </div>
          <span className="font-medium">Force Refresh</span>
        </button>
      </div>
    </div>
  );
};
