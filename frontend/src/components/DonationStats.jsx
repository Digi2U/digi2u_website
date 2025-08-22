import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Users, DollarSign, Heart, Target } from 'lucide-react';

const DonationStats = () => {
  const [stats, setStats] = useState(null);
  const [impact, setImpact] = useState(null);

  useEffect(() => {
    fetchStats();
    fetchImpact();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/donations/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching donation stats:', error);
    }
  };

  const fetchImpact = async () => {
    try {
      const response = await fetch('/api/donations/impact');
      if (response.ok) {
        const data = await response.json();
        setImpact(data);
      }
    } catch (error) {
      console.error('Error fetching impact data:', error);
    }
  };

  if (!stats || !impact) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="bg-white/10 border-white/20 backdrop-blur-sm animate-pulse">
            <CardContent className="p-6">
              <div className="h-16 bg-white/10 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-8">
      {/* Main Stats */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm font-medium">Total Raised</p>
                <p className="text-2xl font-bold text-white">
                  {formatCurrency(stats.total_raised)}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm font-medium">Total Donors</p>
                <p className="text-2xl font-bold text-white">{stats.total_donors}</p>
              </div>
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm font-medium">Students Helped</p>
                <p className="text-2xl font-bold text-white">{impact.students_helped}</p>
              </div>
              <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm font-medium">Avg. Donation</p>
                <p className="text-2xl font-bold text-white">
                  {formatCurrency(stats.average_donation)}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Impact Metrics */}
      <div className="grid md:grid-cols-2 gap-8">
        <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">Community Impact</CardTitle>
            <CardDescription className="text-white/70">
              How your donations are making a difference
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-white/80">Maker-spaces Created</span>
              <Badge variant="secondary" className="bg-white/20 text-white">
                {impact.community_impact.maker_spaces_created}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/80">Workshops Conducted</span>
              <Badge variant="secondary" className="bg-white/20 text-white">
                {impact.community_impact.workshops_conducted}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/80">Certifications Awarded</span>
              <Badge variant="secondary" className="bg-white/20 text-white">
                {impact.community_impact.certifications_awarded}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-white/80">Equipment Purchased</span>
              <Badge variant="secondary" className="bg-white/20 text-white">
                {impact.equipment_purchased}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white">Recent Supporters</CardTitle>
            <CardDescription className="text-white/70">
              Thank you to our recent donors
            </CardDescription>
          </CardHeader>
          <CardContent>
            {stats.recent_donations.length === 0 ? (
              <p className="text-white/70 text-center py-4">
                Be the first to support our mission!
              </p>
            ) : (
              <div className="space-y-3">
                {stats.recent_donations.slice(0, 5).map((donation, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <div>
                      <p className="text-white font-medium">{donation.donor_name}</p>
                      <p className="text-white/60 text-sm">
                        {donation.program !== 'general' ? donation.program : 'General Fund'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-semibold">
                        {formatCurrency(donation.amount)}
                      </p>
                      <p className="text-white/60 text-xs">
                        {new Date(donation.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DonationStats;

