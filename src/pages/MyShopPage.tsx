import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { ShopCategory } from '../types';

const SHOP_CATEGORIES: ShopCategory[] = [
  'Clothing',
  'Grocery',
  'Restaurant',
  'Jewellery',
  'Electronics',
  'Salon',
  'Medical',
  'Mobile',
  'Footwear',
  'Furniture',
  'Hardware',
  'Bakery',
  'Tailor',
  'Gym',
  'Education',
  'Other',
];

const CATEGORY_OPTIONS = SHOP_CATEGORIES.map((cat) => ({
  value: cat,
  label: cat,
}));

export const MyShopPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { shopProfile, saveShopProfile, showToast } = useApp();

  const [shopName, setShopName] = useState(shopProfile?.shopName || '');
  const [category, setCategory] = useState<ShopCategory>(shopProfile?.category || 'Clothing');
  const [contactNumber, setContactNumber] = useState(shopProfile?.contactNumber || '');
  const [address, setAddress] = useState(shopProfile?.address || '');
  const [tagline, setTagline] = useState(shopProfile?.tagline || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const updatedProfile = {
      shopName,
      category,
      logoUrl: shopProfile?.logoUrl || null,
      productPhotos: shopProfile?.productPhotos || [],
      brandColor: shopProfile?.brandColor || '#E85D04',
      contactNumber,
      address,
      preferredLanguage: shopProfile?.preferredLanguage || 'en',
      tagline,
    };
    const success = await saveShopProfile(updatedProfile);
    setIsSaving(false);
    if (success) {
      showToast('Shop profile updated successfully!', 'success');
      navigate(`/home${location.search}`);
    } else {
      showToast('Failed to save shop profile', 'error');
    }
  };

  return (
    <div className="min-h-full flex flex-col justify-between bg-surface animate-page-enter">
      <div className="p-4 border-b border-line flex items-center justify-between bg-card">
        <button
          onClick={() => navigate(`/home${location.search}`)}
          className="p-2 rounded-lg hover:bg-surface text-ink transition-colors"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-bold text-ink text-base">My Shop Profile</h1>
        <div className="w-9" />
      </div>

      <form onSubmit={handleSave} className="p-4 flex-1 overflow-y-auto space-y-4">
        <div className="bg-card p-4 rounded-2xl border border-line shadow-xs space-y-4">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Shop Name</label>
            <Input
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="Enter shop name"
              required
            />
          </div>

          <div>
            <Select
              label="Business Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ShopCategory)}
              options={CATEGORY_OPTIONS}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">Contact Number</label>
            <Input
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              placeholder="10-digit mobile number"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">Address / Location</label>
            <Input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Shop address or city"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">Tagline / Slogan</label>
            <Input
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Quality You Can Trust"
            />
          </div>
        </div>

        <div className="pt-2">
          <Button type="submit" variant="primary" fullWidth size="lg" loading={isSaving}>
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
};
