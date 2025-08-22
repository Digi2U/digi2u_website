import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Heart, CreditCard, Users, Target, CheckCircle } from 'lucide-react';

const DonationModal = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1); // 1: Amount, 2: Details, 3: Confirmation
  const [donationForm, setDonationForm] = useState({
    amount: '',
    customAmount: '',
    donationType: 'one-time',
    frequency: 'monthly',
    program: 'general',
    donorName: '',
    donorEmail: '',
    message: '',
    anonymous: false,
    paymentMethod: 'credit_card'
  });
  const [programs, setPrograms] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [donationResult, setDonationResult] = useState(null);

  const predefinedAmounts = [25, 50, 100, 250, 500, 1000];

  useEffect(() => {
    if (isOpen) {
      fetchPrograms();
    }
  }, [isOpen]);

  const fetchPrograms = async () => {
    try {
      const response = await fetch('/api/donations/programs');
      if (response.ok) {
        const data = await response.json();
        setPrograms(data);
      }
    } catch (error) {
      console.error('Error fetching programs:', error);
    }
  };

  const handleAmountSelect = (amount) => {
    setDonationForm(prev => ({ ...prev, amount: amount.toString(), customAmount: '' }));
  };

  const handleCustomAmount = (value) => {
    setDonationForm(prev => ({ ...prev, customAmount: value, amount: '' }));
  };

  const getSelectedAmount = () => {
    return donationForm.customAmount || donationForm.amount;
  };

  const processDonation = async () => {
    setIsProcessing(true);
    
    try {
      const amount = getSelectedAmount();
      if (!amount || parseFloat(amount) <= 0) {
        alert('Please enter a valid donation amount');
        setIsProcessing(false);
        return;
      }

      const response = await fetch('/api/donations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          donor_name: donationForm.donorName,
          donor_email: donationForm.donorEmail,
          donation_type: donationForm.donationType,
          frequency: donationForm.frequency,
          program: donationForm.program,
          message: donationForm.message,
          anonymous: donationForm.anonymous,
          payment_method: donationForm.paymentMethod
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setDonationResult(result);
        setStep(3);
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error processing donation:', error);
      alert('An error occurred while processing your donation');
    }
    
    setIsProcessing(false);
  };

  const resetForm = () => {
    setStep(1);
    setDonationForm({
      amount: '',
      customAmount: '',
      donationType: 'one-time',
      frequency: 'monthly',
      program: 'general',
      donorName: '',
      donorEmail: '',
      message: '',
      anonymous: false,
      paymentMethod: 'credit_card'
    });
    setDonationResult(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center">
            <Heart className="w-6 h-6 mr-2 text-red-500" />
            Support Our Mission
          </DialogTitle>
        </DialogHeader>

        {step === 1 && (
          <div className="space-y-6">
            {/* Donation Type */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Choose Donation Type</h3>
              <div className="grid grid-cols-2 gap-4">
                <Card 
                  className={`cursor-pointer transition-all ${donationForm.donationType === 'one-time' ? 'ring-2 ring-orange-500' : ''}`}
                  onClick={() => setDonationForm(prev => ({ ...prev, donationType: 'one-time' }))}
                >
                  <CardContent className="p-4 text-center">
                    <Target className="w-8 h-8 mx-auto mb-2 text-orange-500" />
                    <h4 className="font-semibold">One-Time</h4>
                    <p className="text-sm text-gray-600">Make a single donation</p>
                  </CardContent>
                </Card>
                
                <Card 
                  className={`cursor-pointer transition-all ${donationForm.donationType === 'recurring' ? 'ring-2 ring-orange-500' : ''}`}
                  onClick={() => setDonationForm(prev => ({ ...prev, donationType: 'recurring' }))}
                >
                  <CardContent className="p-4 text-center">
                    <Heart className="w-8 h-8 mx-auto mb-2 text-orange-500" />
                    <h4 className="font-semibold">Monthly</h4>
                    <p className="text-sm text-gray-600">Ongoing support</p>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Amount Selection */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Select Amount</h3>
              <div className="grid grid-cols-3 gap-3 mb-4">
                {predefinedAmounts.map((amount) => (
                  <Button
                    key={amount}
                    variant={donationForm.amount === amount.toString() ? "default" : "outline"}
                    onClick={() => handleAmountSelect(amount)}
                    className="h-12"
                  >
                    ${amount}
                  </Button>
                ))}
              </div>
              
              <div>
                <label className="text-sm font-medium">Custom Amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                  <Input
                    type="number"
                    placeholder="Enter amount"
                    value={donationForm.customAmount}
                    onChange={(e) => handleCustomAmount(e.target.value)}
                    className="pl-8"
                    min="1"
                  />
                </div>
              </div>
            </div>

            {/* Program Selection */}
            <div>
              <label className="text-sm font-medium">Support Program</label>
              <Select
                value={donationForm.program}
                onValueChange={(value) => setDonationForm(prev => ({ ...prev, program: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select program" />
                </SelectTrigger>
                <SelectContent>
                  {programs.map((program) => (
                    <SelectItem key={program.id} value={program.id}>
                      <div>
                        <div className="font-medium">{program.name}</div>
                        <div className="text-xs text-gray-500">{program.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button 
              onClick={() => setStep(2)} 
              className="w-full btn-primary"
              disabled={!getSelectedAmount() || parseFloat(getSelectedAmount()) <= 0}
            >
              Continue to Details
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            {/* Donation Summary */}
            <Card className="bg-orange-50 border-orange-200">
              <CardContent className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold">
                      ${getSelectedAmount()} {donationForm.donationType === 'recurring' ? '/month' : ''}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {programs.find(p => p.id === donationForm.program)?.name || 'General Fund'}
                    </p>
                  </div>
                  <Badge variant="secondary">
                    {donationForm.donationType === 'recurring' ? 'Monthly' : 'One-time'}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Donor Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Your Information</h3>
              
              <div>
                <label className="text-sm font-medium">Full Name</label>
                <Input
                  placeholder="Enter your full name"
                  value={donationForm.donorName}
                  onChange={(e) => setDonationForm(prev => ({ ...prev, donorName: e.target.value }))}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Email Address</label>
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={donationForm.donorEmail}
                  onChange={(e) => setDonationForm(prev => ({ ...prev, donorEmail: e.target.value }))}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Message (Optional)</label>
                <Textarea
                  placeholder="Share why you're supporting Digi2U"
                  value={donationForm.message}
                  onChange={(e) => setDonationForm(prev => ({ ...prev, message: e.target.value }))}
                  rows={3}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="anonymous"
                  checked={donationForm.anonymous}
                  onCheckedChange={(checked) => setDonationForm(prev => ({ ...prev, anonymous: checked }))}
                />
                <label htmlFor="anonymous" className="text-sm">
                  Make this donation anonymous
                </label>
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Payment Method</h3>
              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <CreditCard className="w-6 h-6 text-gray-500" />
                  <div>
                    <p className="font-medium">Credit/Debit Card</p>
                    <p className="text-sm text-gray-500">Secure payment processing</p>
                  </div>
                </div>
              </Card>
            </div>

            <div className="flex space-x-4">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                Back
              </Button>
              <Button 
                onClick={processDonation} 
                className="flex-1 btn-primary"
                disabled={!donationForm.donorName || !donationForm.donorEmail || isProcessing}
              >
                {isProcessing ? 'Processing...' : `Donate $${getSelectedAmount()}`}
              </Button>
            </div>
          </div>
        )}

        {step === 3 && donationResult && (
          <div className="text-center space-y-6">
            <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            
            <div>
              <h3 className="text-2xl font-bold text-green-600 mb-2">Thank You!</h3>
              <p className="text-gray-600">
                Your donation of ${donationResult.donation.amount} has been processed successfully.
              </p>
            </div>

            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Donation ID:</span>
                    <span className="font-mono">{donationResult.donation_id.slice(0, 8)}...</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Amount:</span>
                    <span className="font-semibold">${donationResult.donation.amount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Type:</span>
                    <span>{donationResult.donation.donation_type}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="text-sm text-gray-600">
              <p>A confirmation email has been sent to {donationResult.donation.donor_email}</p>
              <p>Your donation helps us continue providing STEAM education to underserved communities.</p>
            </div>

            <Button onClick={handleClose} className="w-full btn-primary">
              Close
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default DonationModal;

