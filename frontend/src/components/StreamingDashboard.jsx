import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Play, Users, Clock, Eye } from 'lucide-react';

const StreamingDashboard = () => {
  const [activeStreams, setActiveStreams] = useState([]);
  const [selectedStream, setSelectedStream] = useState(null);
  const [isViewerModalOpen, setIsViewerModalOpen] = useState(false);

  useEffect(() => {
    fetchActiveStreams();
    const interval = setInterval(fetchActiveStreams, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchActiveStreams = async () => {
    try {
      const response = await fetch('/api/streams');
      if (response.ok) {
        const streams = await response.json();
        setActiveStreams(streams);
      }
    } catch (error) {
      console.error('Error fetching streams:', error);
    }
  };

  const joinStream = async (stream) => {
    try {
      const response = await fetch(`/api/streams/${stream.id}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          viewer_id: `viewer_${Date.now()}`
        }),
      });

      if (response.ok) {
        setSelectedStream(stream);
        setIsViewerModalOpen(true);
      }
    } catch (error) {
      console.error('Error joining stream:', error);
    }
  };

  const formatDuration = (startTime) => {
    const start = new Date(startTime);
    const now = new Date();
    const diff = Math.floor((now - start) / 1000 / 60); // minutes
    
    if (diff < 60) {
      return `${diff}m`;
    } else {
      const hours = Math.floor(diff / 60);
      const minutes = diff % 60;
      return `${hours}h ${minutes}m`;
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-4">Live Streams</h2>
        <p className="text-white/80">Join live educational broadcasts from our community</p>
      </div>

      {activeStreams.length === 0 ? (
        <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
          <CardContent className="text-center py-12">
            <Play className="w-16 h-16 mx-auto mb-4 text-white/50" />
            <h3 className="text-xl font-semibold text-white mb-2">No Active Streams</h3>
            <p className="text-white/70">
              Be the first to start streaming! Share your knowledge with the community.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeStreams.map((stream) => (
            <Card key={stream.id} className="bg-white/10 border-white/20 backdrop-blur-sm card-hover">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <Badge className="bg-red-600 text-white animate-pulse mb-2">
                    🔴 LIVE
                  </Badge>
                  <Badge variant="secondary" className="bg-white/20 text-white">
                    {stream.category}
                  </Badge>
                </div>
                <CardTitle className="text-white text-lg line-clamp-2">
                  {stream.title}
                </CardTitle>
                <CardDescription className="text-white/70">
                  by {stream.broadcaster}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm text-white/70 mb-4">
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-1" />
                    {stream.viewers} viewers
                  </div>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {formatDuration(stream.started_at)}
                  </div>
                </div>
                
                <Button 
                  onClick={() => joinStream(stream)}
                  className="w-full btn-primary"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Watch Stream
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Stream Viewer Modal */}
      <Dialog open={isViewerModalOpen} onOpenChange={setIsViewerModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <Badge className="bg-red-600 text-white animate-pulse mr-2">
                🔴 LIVE
              </Badge>
              {selectedStream?.title}
            </DialogTitle>
          </DialogHeader>
          
          {selectedStream && (
            <div className="space-y-4">
              {/* Video Player Placeholder */}
              <div className="bg-black rounded-lg aspect-video flex items-center justify-center">
                <div className="text-center text-white">
                  <Play className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg">Stream Video Player</p>
                  <p className="text-sm opacity-70">
                    In a production environment, this would show the live video stream
                  </p>
                </div>
              </div>
              
              {/* Stream Info */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">Stream Details</h4>
                  <div className="space-y-1 text-sm">
                    <p><span className="font-medium">Broadcaster:</span> {selectedStream.broadcaster}</p>
                    <p><span className="font-medium">Category:</span> {selectedStream.category}</p>
                    <p><span className="font-medium">Started:</span> {new Date(selectedStream.started_at).toLocaleString()}</p>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2">Live Chat</h4>
                  <div className="bg-gray-100 rounded p-3 h-32 overflow-y-auto">
                    <p className="text-sm text-gray-500">
                      Chat functionality would be implemented here with real-time messaging
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StreamingDashboard;

