import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { createAuction } from '../redux/slices/auctionSlice';
import ThreeViewer from '../components/ThreeViewer';

const CATEGORIES = ['Electronics', 'Art', 'Jewelry', 'Collectibles', 'Fashion', 'Vehicles', 'Real Estate', 'Other'];
const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor'];

const DURATION_PRESETS = [
  { label: '1 Hour', hours: 1 },
  { label: '6 Hours', hours: 6 },
  { label: '1 Day', hours: 24 },
  { label: '3 Days', hours: 72 },
  { label: '7 Days', hours: 168 },
  { label: '14 Days', hours: 336 },
];

const FormSection = ({ title, children }) => (
  <div className="glass rounded-2xl p-6 space-y-5">
    <h2 className="font-display font-semibold text-lg text-white">{title}</h2>
    {children}
  </div>
);

const Field = ({ label, required, hint, children }) => (
  <div>
    <label className="block text-sm font-medium text-white/60 mb-2">
      {label} {required && <span className="text-gold-500">*</span>}
    </label>
    {children}
    {hint && <p className="text-xs text-white/30 mt-1">{hint}</p>}
  </div>
);

const CreateAuctionPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((s) => s.auctions);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Electronics',
    condition: 'Good',
    startingPrice: '',
    reservePrice: '',
    buyNowPrice: '',
    location: '',
    shipping: 'Buyer pays shipping',
    tags: '',
    imageUrl: '',
    durationHours: 24,
  });

  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(1);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim() || form.title.length < 3) errs.title = 'Title must be at least 3 characters';
    if (!form.description.trim() || form.description.length < 10) errs.description = 'Description must be at least 10 characters';
    if (!form.startingPrice || parseFloat(form.startingPrice) < 0.01) errs.startingPrice = 'Starting price must be at least $0.01';
    if (form.buyNowPrice && parseFloat(form.buyNowPrice) <= parseFloat(form.startingPrice)) {
      errs.buyNowPrice = 'Buy now price must be higher than starting price';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      setStep(1);
      return;
    }

    const endTime = new Date(Date.now() + form.durationHours * 3600 * 1000);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      condition: form.condition,
      startingPrice: parseFloat(form.startingPrice),
      endTime: endTime.toISOString(),
      location: form.location.trim(),
      shipping: form.shipping.trim(),
      tags: form.tags.trim(),
    };

    if (form.reservePrice) payload.reservePrice = parseFloat(form.reservePrice);
    if (form.buyNowPrice) payload.buyNowPrice = parseFloat(form.buyNowPrice);
    if (form.imageUrl.trim()) {
      payload.images = [{ url: form.imageUrl.trim(), publicId: '' }];
    }

    const result = await dispatch(createAuction(payload));
    if (!result.error) {
      navigate(`/auctions/${result.payload._id}`);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-display text-4xl font-bold text-white">Create Auction</h1>
          <p className="text-white/40 mt-1">List your item and start receiving bids</p>
        </motion.div>

        {/* Step indicator */}
        <div className="flex items-center gap-0 mb-8">
          {['Item Info', 'Pricing', 'Preview'].map((label, i) => (
            <React.Fragment key={i}>
              <button
                onClick={() => setStep(i + 1)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  step === i + 1 ? 'bg-gold-500 text-obsidian-950' : step > i + 1 ? 'text-green-400' : 'text-white/40'
                }`}
              >
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  step === i + 1 ? 'bg-obsidian-950/20' : step > i + 1 ? 'bg-green-500/20' : 'glass'
                }`}>
                  {step > i + 1 ? '✓' : i + 1}
                </span>
                {label}
              </button>
              {i < 2 && <div className={`h-px flex-1 mx-1 ${step > i + 1 ? 'bg-green-500/40' : 'bg-white/10'}`} />}
            </React.Fragment>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main form */}
            <div className="lg:col-span-2 space-y-5">
              {/* STEP 1 */}
              {step === 1 && (
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
                  <FormSection title="📦 Item Details">
                    <Field label="Title" required>
                      <input
                        type="text"
                        name="title"
                        value={form.title}
                        onChange={handleChange}
                        className={`input-field ${errors.title ? 'ring-2 ring-red-500/50' : ''}`}
                        placeholder="e.g. Vintage Rolex Submariner 1965"
                        maxLength={100}
                      />
                      {errors.title && <p className="text-xs text-red-400 mt-1">{errors.title}</p>}
                    </Field>

                    <Field label="Description" required>
                      <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        rows={5}
                        className={`input-field resize-none ${errors.description ? 'ring-2 ring-red-500/50' : ''}`}
                        placeholder="Describe your item in detail — condition, history, dimensions, etc."
                        maxLength={2000}
                      />
                      <div className="flex justify-between text-xs text-white/30 mt-1">
                        {errors.description && <span className="text-red-400">{errors.description}</span>}
                        <span className="ml-auto">{form.description.length}/2000</span>
                      </div>
                    </Field>

                    <div className="grid grid-cols-2 gap-4">
                      <Field label="Category" required>
                        <select name="category" value={form.category} onChange={handleChange} className="input-field">
                          {CATEGORIES.map((c) => <option key={c} value={c} className="bg-obsidian-900">{c}</option>)}
                        </select>
                      </Field>
                      <Field label="Condition">
                        <select name="condition" value={form.condition} onChange={handleChange} className="input-field">
                          {CONDITIONS.map((c) => <option key={c} value={c} className="bg-obsidian-900">{c}</option>)}
                        </select>
                      </Field>
                    </div>

                    <Field label="Tags" hint="Comma-separated keywords to help buyers find your item">
                      <input
                        type="text"
                        name="tags"
                        value={form.tags}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="vintage, luxury, collectible, rare"
                      />
                    </Field>

                    <Field label="Image URL" hint="Paste a direct image URL (or leave blank for placeholder)">
                      <input
                        type="url"
                        name="imageUrl"
                        value={form.imageUrl}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="https://example.com/image.jpg"
                      />
                    </Field>
                  </FormSection>

                  <FormSection title="📍 Logistics">
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="Location">
                        <input
                          type="text"
                          name="location"
                          value={form.location}
                          onChange={handleChange}
                          className="input-field"
                          placeholder="New York, NY"
                        />
                      </Field>
                      <Field label="Shipping">
                        <input
                          type="text"
                          name="shipping"
                          value={form.shipping}
                          onChange={handleChange}
                          className="input-field"
                          placeholder="Buyer pays shipping"
                        />
                      </Field>
                    </div>
                  </FormSection>

                  <button type="button" onClick={() => setStep(2)} className="btn-primary w-full py-4">
                    Continue to Pricing →
                  </button>
                </motion.div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
                  <FormSection title="💰 Pricing">
                    <Field label="Starting Price" required hint="The minimum bid to start the auction">
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gold-400 font-bold">$</span>
                        <input
                          type="number"
                          name="startingPrice"
                          value={form.startingPrice}
                          onChange={handleChange}
                          className={`input-field pl-8 font-mono ${errors.startingPrice ? 'ring-2 ring-red-500/50' : ''}`}
                          placeholder="0.00"
                          min="0.01"
                          step="0.01"
                        />
                      </div>
                      {errors.startingPrice && <p className="text-xs text-red-400 mt-1">{errors.startingPrice}</p>}
                    </Field>

                    <Field label="Reserve Price" hint="Minimum acceptable price (optional, hidden from bidders)">
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-bold">$</span>
                        <input
                          type="number"
                          name="reservePrice"
                          value={form.reservePrice}
                          onChange={handleChange}
                          className="input-field pl-8 font-mono"
                          placeholder="Optional"
                          min="0"
                          step="0.01"
                        />
                      </div>
                    </Field>

                    <Field label="Buy Now Price" hint="Allow instant purchase at this price (optional)">
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-bold">$</span>
                        <input
                          type="number"
                          name="buyNowPrice"
                          value={form.buyNowPrice}
                          onChange={handleChange}
                          className={`input-field pl-8 font-mono ${errors.buyNowPrice ? 'ring-2 ring-red-500/50' : ''}`}
                          placeholder="Optional"
                          min="0"
                          step="0.01"
                        />
                      </div>
                      {errors.buyNowPrice && <p className="text-xs text-red-400 mt-1">{errors.buyNowPrice}</p>}
                    </Field>
                  </FormSection>

                  <FormSection title="⏱ Auction Duration">
                    <div className="grid grid-cols-3 gap-2">
                      {DURATION_PRESETS.map((d) => (
                        <button
                          key={d.hours}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, durationHours: d.hours }))}
                          className={`py-3 px-4 rounded-xl text-sm font-medium transition-all ${
                            form.durationHours === d.hours
                              ? 'bg-gold-500 text-obsidian-950 font-bold'
                              : 'glass text-white/60 hover:text-white'
                          }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                    <div className="glass-gold rounded-xl p-3 text-sm text-gold-400 text-center">
                      Auction ends:{' '}
                      <span className="font-semibold font-mono">
                        {new Date(Date.now() + form.durationHours * 3600 * 1000).toLocaleString()}
                      </span>
                    </div>
                  </FormSection>

                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep(1)} className="btn-ghost flex-1 py-4">
                      ← Back
                    </button>
                    <button type="button" onClick={() => setStep(3)} className="btn-primary flex-1 py-4">
                      Preview →
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 3 - Preview + Submit */}
              {step === 3 && (
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
                  <FormSection title="✅ Review & Publish">
                    <div className="space-y-3">
                      {[
                        { label: 'Title', value: form.title || '—' },
                        { label: 'Category', value: form.category },
                        { label: 'Condition', value: form.condition },
                        { label: 'Starting Price', value: form.startingPrice ? `$${parseFloat(form.startingPrice).toFixed(2)}` : '—' },
                        { label: 'Reserve Price', value: form.reservePrice ? `$${parseFloat(form.reservePrice).toFixed(2)}` : 'None' },
                        { label: 'Buy Now Price', value: form.buyNowPrice ? `$${parseFloat(form.buyNowPrice).toFixed(2)}` : 'None' },
                        { label: 'Duration', value: `${form.durationHours >= 24 ? `${form.durationHours / 24} day(s)` : `${form.durationHours} hour(s)`}` },
                        { label: 'Location', value: form.location || 'Not specified' },
                      ].map(({ label, value }) => (
                        <div key={label} className="flex justify-between py-2 border-b border-white/5">
                          <span className="text-sm text-white/40">{label}</span>
                          <span className="text-sm text-white font-medium">{value}</span>
                        </div>
                      ))}
                    </div>

                    {form.imageUrl && (
                      <div>
                        <p className="text-sm text-white/40 mb-2">Preview Image</p>
                        <img
                          src={form.imageUrl}
                          alt="Preview"
                          className="w-full h-48 object-cover rounded-xl"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      </div>
                    )}
                  </FormSection>

                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep(2)} className="btn-ghost flex-1 py-4">
                      ← Back
                    </button>
                    <motion.button
                      type="submit"
                      disabled={loading}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="btn-primary flex-1 py-4 flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-obsidian-950/30 border-t-obsidian-950 rounded-full animate-spin" />
                          Publishing...
                        </>
                      ) : (
                        '🚀 Publish Auction'
                      )}
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Sidebar: 3D preview */}
            <div className="space-y-5">
              <ThreeViewer category={form.category} />
              <div className="glass rounded-2xl p-5 text-sm text-white/50 space-y-3">
                <h3 className="text-white font-medium">💡 Tips for a great listing</h3>
                <ul className="space-y-2">
                  {[
                    'Use clear, high-quality photos',
                    'Describe any defects honestly',
                    'Set a competitive starting price',
                    'Provide accurate shipping info',
                    'Use relevant tags for discoverability',
                  ].map((tip) => (
                    <li key={tip} className="flex gap-2">
                      <span className="text-gold-500 shrink-0">✓</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateAuctionPage;
