import React, { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Play, StopCircle, Users, MessageCircle, Camera, Mic, MicOff, VideoOff, Video } from 'lucide-react';

const StreamingModal = ({ isOpen, onClose }) => {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamData, setStreamData] = useState(null);
  const [streamForm, setStreamForm] = useState({
    title: '',
    description: '',
    category: ''
  });
  const [chatMessages, setChatMessages] = useState([]);
  const [chatMessage, setChatMessage] = useState('');
  const [viewerCount, setViewerCount] = useState(0);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const categories = [
    'Technology', 'Education', 'STEAM', '3D Design', 'Audio Production',
    'Art & Design', 'Film & TV', 'Programming', 'Maker Space', 'Certification'
  ];

  useEffect(() => {
    if (isOpen && !isStreaming) {
      initializeCamera();
    }
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [isOpen]);

  const initializeCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      streamRef.current = stream;
    } catch (error) {
      console.error('Error accessing camera:', error);
    }
  };

  const startStream = async () => {
    if (!streamForm.title || !streamForm.category) {
      alert('Please fill in title and category');
      return;
    }

    try {
      const response = await fetch('/api/streams/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: streamForm.title,
          description: streamForm.description,
          category: streamForm.category,
          broadcaster: 'Current User' // In real app, get from auth
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setStreamData(data.stream_data);
        setIsStreaming(true);
        
        // Simulate viewer count updates
        const interval = setInterval(() => {
          setViewerCount(prev => Math.max(0, prev + Math.floor(Math.random() * 3) - 1));
        }, 5000);

        return () => clearInterval(interval);
      }
    } catch (error) {
      console.error('Error starting stream:', error);
    }
  };

  const stopStream = async () => {
    if (streamData) {
      try {
        await fetch(`/api/streams/${streamData.id}/stop`, {
          method: 'POST',
        });
        
        setIsStreaming(false);
        setStreamData(null);
        setViewerCount(0);
        setChatMessages([]);
      } catch (error) {
        console.error('Error stopping stream:', error);
      }
    }
  };

  const sendChatMessage = async () => {
    if (!chatMessage.trim() || !streamData) return;

    try {
      const response = await fetch(`/api/streams/${streamData.id}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: chatMessage,
          username: 'Broadcaster'
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setChatMessages(prev => [...prev, data.chat_message]);
        setChatMessage('');
      }
    } catch (error) {
      console.error('Error sending chat message:', error);
    }
  };

  const toggleVideo = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !isVideoEnabled;
        setIsVideoEnabled(!isVideoEnabled);
      }
    }
  };

  const toggleAudio = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !isAudioEnabled;
        setIsAudioEnabled(!isAudioEnabled);
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {isStreaming ? 'Live Streaming' : 'Start Your Stream'}
          </DialogTitle>
        </DialogHeader>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Video Preview/Stream */}
          <div className="lg:col-span-2">
            <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
              
              {isStreaming && (
                <div className="absolute top-4 left-4">
                  <Badge className="bg-red-600 text-white animate-pulse">
                    🔴 LIVE
                  </Badge>
                </div>
              )}

              {isStreaming && (
                <div className="absolute top-4 right-4 flex items-center space-x-2">
                  <Badge variant="secondary" className="bg-black/50 text-white">
                    <Users className="w-4 h-4 mr-1" />
                    {viewerCount}
                  </Badge>
                </div>
              )}

              {/* Stream Controls */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center space-x-4">
                <Button
                  size="sm"
                  variant={isVideoEnabled ? "default" : "destructive"}
                  onClick={toggleVideo}
                >
                  {isVideoEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                </Button>
                <Button
                  size="sm"
                  variant={isAudioEnabled ? "default" : "destructive"}
                  onClick={toggleAudio}
                >
                  {isAudioEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            {/* Stream Actions */}
            <div className="mt-4 flex justify-center space-x-4">
              {!isStreaming ? (
                <Button onClick={startStream} className="btn-primary">
                  <Play className="w-4 h-4 mr-2" />
                  Start Stream
                </Button>
              ) : (
                <Button onClick={stopStream} variant="destructive">
                  <StopCircle className="w-4 h-4 mr-2" />
                  Stop Stream
                </Button>
              )}
            </div>
          </div>

          {/* Stream Settings / Chat */}
          <div className="space-y-6">
            {!isStreaming ? (
              /* Stream Setup Form */
              <Card>
                <CardHeader>
                  <CardTitle>Stream Settings</CardTitle>
                  <CardDescription>Configure your stream details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Stream Title</label>
                    <Input
                      placeholder="Enter stream title"
                      value={streamForm.title}
                      onChange={(e) => setStreamForm(prev => ({ ...prev, title: e.target.value }))}
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Category</label>
                    <Select
                      value={streamForm.category}
                      onValueChange={(value) => setStreamForm(prev => ({ ...prev, category: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea
                      placeholder="Describe your stream"
                      value={streamForm.description}
                      onChange={(e) => setStreamForm(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            ) : (
              /* Live Chat */
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Live Chat
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 overflow-y-auto border rounded p-3 mb-4 space-y-2">
                    {chatMessages.length === 0 ? (
                      <p className="text-gray-500 text-sm">No messages yet. Start the conversation!</p>
                    ) : (
                      chatMessages.map((msg) => (
                        <div key={msg.id} className="text-sm">
                          <span className="font-medium text-blue-600">{msg.username}:</span>
                          <span className="ml-2">{msg.message}</span>
                        </div>
                      ))
                    )}
                  </div>
                  
                  <div className="flex space-x-2">
                    <Input
                      placeholder="Type a message..."
                      value={chatMessage}
                      onChange={(e) => setChatMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                    />
                    <Button onClick={sendChatMessage} size="sm">
                      Send
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Stream Info */}
            {isStreaming && streamData && (
              <Card>
                <CardHeader>
                  <CardTitle>Stream Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div>
                    <span className="font-medium">Title:</span>
                    <p className="text-sm text-gray-600">{streamData.title}</p>
                  </div>
                  <div>
                    <span className="font-medium">Category:</span>
                    <Badge variant="outline" className="ml-2">{streamData.category}</Badge>
                  </div>
                  <div>
                    <span className="font-medium">Started:</span>
                    <p className="text-sm text-gray-600">
                      {new Date(streamData.started_at).toLocaleTimeString()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default StreamingModal;

