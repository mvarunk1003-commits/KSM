import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { SearchIcon, ClockIcon, ArrowRightIcon } from '../components/Icons';
import { TEMPLE_INFO, BANK_DETAILS, SEVA_CATEGORIES, SEVA_CATALOG } from '../config/templeConfig';
import API_BASE from '../config/api';
import { getImageUrl } from '../utils/imageUtils';

function Donation() {
  const navigate = useNavigate();
  const [sevas, setSevas] = useState(SEVA_CATALOG);
  const [formData, setFormData] = useState({
    donorName: '',
    email: '',
    phone: '',
    address: '',
    amount: '',
    purpose: 'General Donation',
    paymentMethod: 'UPI Payment'
  });
  const [selectedSevaId, setSelectedSevaId] = useState(null);
  const [sevaSearch, setSevaSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortOrder, setSortOrder] = useState('default'); // 'default' | 'amount-asc' | 'amount-desc'
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/sevas`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setSevas(data);
        }
      })
      .catch(() => {
        // Fallback silently to static SEVA_CATALOG
      });
    return () => { active = false; };
  }, []);

  const dynamicCategories = useMemo(() => {
    const cats = new Set(SEVA_CATEGORIES);
    sevas.forEach((s) => {
      if (s.category) cats.add(s.category);
    });
    return Array.from(cats);
  }, [sevas]);

  const presetAmounts = ['501', '1001', '2501', '5001', '10001'];

  const handleSelectSeva = (seva) => {
    if (seva.isAvailable === false) return;
    if (error) setError('');
    setSelectedSevaId(seva.id);
    setFormData((prev) => ({
      ...prev,
      purpose: seva.purpose || seva.name,
      amount: String(seva.amount),
    }));
    const formPanel = document.querySelector('.seva-form-panel');
    if (formPanel && typeof window !== 'undefined' && window.innerWidth <= 1024) {
      formPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    const nameInput = document.getElementById('donor-name');
    if (nameInput) {
      nameInput.focus({ preventScroll: typeof window !== 'undefined' && window.innerWidth <= 1024 });
    }
  };

  const filteredGroupedSevas = useMemo(() => {
    const q = sevaSearch.trim().toLowerCase();
    let list = sevas.filter((seva) => {
      if (selectedCategory !== 'All' && seva.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        (seva.name && seva.name.toLowerCase().includes(q)) ||
        (seva.nameKannada && seva.nameKannada.toLowerCase().includes(q)) ||
        (seva.description && seva.description.toLowerCase().includes(q)) ||
        (seva.details && seva.details.toLowerCase().includes(q)) ||
        (seva.schedule && seva.schedule.toLowerCase().includes(q))
      );
    });

    if (sortOrder === 'amount-asc') {
      list = [...list].sort((a, b) => (parseFloat(a.amount) || 0) - (parseFloat(b.amount) || 0));
    } else if (sortOrder === 'amount-desc') {
      list = [...list].sort((a, b) => (parseFloat(b.amount) || 0) - (parseFloat(a.amount) || 0));
    }

    if (sortOrder !== 'default') {
      return [{ category: selectedCategory === 'All' ? 'Matching Sevas' : selectedCategory, items: list }];
    }

    return dynamicCategories
      .filter((cat) => selectedCategory === 'All' || selectedCategory === cat)
      .map((cat) => ({
        category: cat,
        items: list.filter((item) => item.category === cat),
      }))
      .filter((group) => group.items.length > 0);
  }, [sevas, dynamicCategories, sevaSearch, selectedCategory, sortOrder]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (error) setError('');

    if (name === 'amount') {
      const numValue = value.replace(/[^0-9.]/g, '');
      setFormData(prev => ({ ...prev, [name]: numValue }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSelectPreset = (amt) => {
    if (error) setError('');
    setFormData(prev => ({ ...prev, amount: amt }));
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.donorName.trim()) {
      setError('Please enter your full name');
      return;
    }

    if (!formData.email.trim() || !validateEmail(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      setError('Please enter a valid donation amount');
      return;
    }

    // Redirect to payment page with form data as route state
    navigate('/payment', {
      state: {
        formData: {
          ...formData,
          amount: parseFloat(formData.amount),
        },
      },
    });
  };

  return (
    <div>
      <Header />

      <main id="main-content" className="container" role="main">
        <section className="section" aria-labelledby="donation-page-heading">
          <div className="section-header">
            <div>
              <h1 id="donation-page-heading" className="section-title">Online Seva &amp; Donation / ಕಾಣಿಕೆ</h1>
              <p className="section-subtitle">Contribute towards temple sevas, Annadanam, and mutt development</p>
            </div>
          </div>

          <div className="seva-page-layout">
            {/* Left Column: Categorized Traditional Seva List */}
            <section className="seva-directory-section" aria-label="Sacred Seva Directory">
              <div className="seva-directory-intro">
                <h2 className="seva-directory-heading">Sacred Seva List / ಪೂಜಾ ಮತ್ತು ಸೇವಾ ವಿವರಗಳು</h2>
                <p className="seva-directory-prose">
                  Browse official Mutt sevas by category. Select any seva below to pre-fill your offering details in the contribution form, or enter a custom contribution amount directly.
                </p>
              </div>

              {/* Search, Category Filter & Sort Bar */}
              <div className="seva-toolbar">
                <div className="seva-search-box">
                  <SearchIcon size={17} className="seva-search-icon" />
                  <label htmlFor="seva-search-input" className="sr-only">Search Sevas</label>
                  <input
                    id="seva-search-input"
                    type="text"
                    value={sevaSearch}
                    onChange={(e) => setSevaSearch(e.target.value)}
                    placeholder="Search sevas by name or offering..."
                    className="form-input seva-search-input"
                  />
                </div>

                <div className="seva-sort-wrap">
                  <label htmlFor="seva-sort-select" className="sr-only">Sort Sevas</label>
                  <select
                    id="seva-sort-select"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="form-select seva-sort-select"
                    aria-label="Sort sevas"
                  >
                    <option value="default">Grouped by Category</option>
                    <option value="amount-asc">Amount: Low to High</option>
                    <option value="amount-desc">Amount: High to Low</option>
                  </select>
                </div>
              </div>

              <div className="seva-category-tabs" role="tablist" aria-label="Seva categories">
                {['All', ...dynamicCategories].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === cat}
                    className={`feed-tab-btn ${selectedCategory === cat ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Grouped Editorial Seva Rows */}
              {filteredGroupedSevas.length > 0 ? (
                filteredGroupedSevas.map((group) => (
                  <div key={group.category} className="seva-category-group">
                    <h3 className="seva-category-title">{group.category}</h3>
                    <ul className="seva-list">
                      {group.items.map((seva) => {
                        const isSelected = selectedSevaId === seva.id;
                        const isAvail = seva.isAvailable !== false;
                        return (
                          <li
                            key={seva.id}
                            className={`seva-list-row ${isSelected ? 'is-selected' : ''} ${!isAvail ? 'is-unavailable' : ''}`}
                          >
                            {seva.image && (
                              <div className="seva-row-thumb" aria-hidden="true">
                                <img src={getImageUrl(seva.image)} alt="" loading="lazy" />
                              </div>
                            )}
                            <div className="seva-row-info">
                              <div className="seva-row-header">
                                <h4 className="seva-row-name">{seva.name}</h4>
                                {seva.nameKannada && <span className="seva-row-kannada">{seva.nameKannada}</span>}
                                {!isAvail && <span className="badge badge-danger" style={{ fontSize: '0.7rem' }}>Currently Unavailable</span>}
                              </div>
                              <p className="seva-row-desc">{seva.description}</p>
                              {seva.details && (
                                <p className="seva-row-details">{seva.details}</p>
                              )}
                              <div className="seva-row-meta">
                                {seva.schedule && (
                                  <span className="seva-meta-chip">
                                    <ClockIcon size={13} />
                                    <span>{seva.schedule}</span>
                                  </span>
                                )}
                                <span className="seva-meta-purpose">{seva.purpose}</span>
                              </div>
                            </div>

                            <div className="seva-row-actions">
                              <div className="seva-row-amount">
                                ₹{(parseFloat(seva.amount) || 0).toLocaleString('en-IN')}
                              </div>
                              <button
                                type="button"
                                className={`btn btn-sm seva-book-btn ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => handleSelectSeva(seva)}
                                disabled={!isAvail}
                              >
                                <span>{!isAvail ? 'Unavailable' : isSelected ? 'Selected ✓' : 'Select Seva'}</span>
                                {isAvail && !isSelected && <ArrowRightIcon size={14} />}
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))
              ) : (
                <div className="editorial-empty-state">
                  <p>No sevas match "{sevaSearch}".</p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setSevaSearch('');
                      setSelectedCategory('All');
                    }}
                    style={{ marginTop: 'var(--spacing-sm)' }}
                  >
                    Reset Filters
                  </button>
                </div>
              )}

              <div className="seva-receipt-note">
                <p>
                  Official E-Receipts are generated immediately upon confirmation and fit standard A4 / A5 print layouts for your records.
                </p>
              </div>
            </section>

            {/* Right Column: Sticky Donation Form */}
            <aside className="seva-form-panel" aria-label="Donation submission form">
              <div className="card">
                <header className="card-header">
                  <h2 className="card-title">Devotee Contribution Form</h2>
                </header>
                <div className="card-content">
                {error && (
                  <div className="message error" role="alert" aria-live="assertive">
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="donation-form">
                  <fieldset style={{ border: 'none', padding: 0, margin: '0 0 var(--spacing-md) 0' }}>
                    <legend className="sr-only">Personal and Contact Details</legend>

                    <div className="form-group">
                      <label htmlFor="donor-name" className="form-label">
                        Full Name / ಭಕ್ತರ ಹೆಸರು <span className="required-indicator" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="donor-name"
                        type="text"
                        name="donorName"
                        value={formData.donorName}
                        onChange={handleInputChange}
                        className="form-input"
                        placeholder="e.g. Suresh Kumar"
                        required

                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="donor-email" className="form-label">
                          Email Address <span className="required-indicator" aria-hidden="true">*</span>
                        </label>
                        <input
                          id="donor-email"
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className="form-input"
                          placeholder="suresh@example.com"
                          required

                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="donor-phone" className="form-label">
                          Phone Number
                        </label>
                        <input
                          id="donor-phone"
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className="form-input"
                          placeholder="+91 9876543210"

                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="donor-address" className="form-label">
                        Postal Address
                      </label>
                      <textarea
                        id="donor-address"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        className="form-textarea"
                        rows="2"

                        placeholder="Residential address / Gothram / Nakshatram (optional)"
                      />
                    </div>
                  </fieldset>

                  <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
                    <legend className="sr-only">Contribution Amount and Mode</legend>

                    {/* Preset Amount Badges */}
                    <div className="form-group">
                      <label className="form-label">Quick Select Seva Amount (₹):</label>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                        {presetAmounts.map(amt => (
                          <button
                            key={amt}
                            type="button"
                            className={`btn btn-sm ${formData.amount === amt ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => handleSelectPreset(amt)}
                          >
                            ₹{amt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="donation-amount" className="form-label">
                        Contribution Amount (₹) <span className="required-indicator" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="donation-amount"
                        type="number"
                        name="amount"
                        value={formData.amount}
                        onChange={handleInputChange}
                        className="form-input"
                        required
                        min="1"

                        placeholder="Enter custom amount in rupees"
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="donation-purpose" className="form-label">
                          Seva Purpose / ಕಾಣಿಕೆ ಉದ್ದೇಶ
                        </label>
                        <select
                          id="donation-purpose"
                          name="purpose"
                          value={formData.purpose}
                          onChange={handleInputChange}
                          className="form-select"

                        >
                          <option value="General Donation">General Donation / ಸಾಮಾನ್ಯ ಕಾಣಿಕೆ</option>
                          <option value="Annadanam Seva">Annadanam Seva / ಅನ್ನದಾನ ಸೇವೆ</option>
                          <option value="Temple Maintenance">Temple Maintenance / ಜೀರ್ಣೋದ್ಧಾರ</option>
                          <option value="Spiritual Programs">Vedic Rituals &amp; Poojas</option>
                          <option value="Educational Activities">Veda Pathashala Support</option>
                          <option value="Special Ceremonies">Navaratri &amp; Shankara Jayanti</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label htmlFor="donation-payment-method" className="form-label">
                          Payment Mode
                        </label>
                        <select
                          id="donation-payment-method"
                          name="paymentMethod"
                          value={formData.paymentMethod}
                          onChange={handleInputChange}
                          className="form-select"

                        >
                          <option value="UPI Payment">UPI (GPay / PhonePe / Paytm)</option>
                          <option value="Online Transfer">Net Banking / NEFT / IMPS</option>
                          <option value="Cheque">Cheque / Demand Draft</option>
                          <option value="Cash">Cash at Mutt Office</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-actions" style={{ justifyContent: 'flex-start' }}>
                      <button
                        type="submit"
                        className="btn btn-primary btn-lg"
                      >
                        Proceed to Payment →
                      </button>
                    </div>
                  </fieldset>
                </form>
              </div>
            </div>
            </aside>
          </div>
        </section>

        {/* Bank & UPI Account Details Section (Structured Info Strip) */}
        <section className="section" aria-labelledby="bank-details-heading">
          <div className="section-header">
            <div>
              <h2 id="bank-details-heading" className="section-title">Official Bank &amp; UPI Accounts</h2>
              <p className="section-subtitle">Direct transfer information and office assistance for devotees</p>
            </div>
          </div>

          <div className="bank-info-strip">
            <div className="bank-info-col">
              <span className="editorial-program-schedule">Direct Deposit</span>
              <h3 className="bank-col-heading">Bank Account Details</h3>
              <dl className="bank-dl">
                <div><dt>Account Name</dt><dd>{BANK_DETAILS.accountName}</dd></div>
                <div><dt>A/C Number</dt><dd>{BANK_DETAILS.accountNumber}</dd></div>
                <div><dt>IFSC Code</dt><dd>{BANK_DETAILS.ifsc}</dd></div>
                <div><dt>Bank &amp; Branch</dt><dd>{BANK_DETAILS.bankName} — {BANK_DETAILS.branch}</dd></div>
              </dl>
            </div>

            <div className="bank-info-col">
              <span className="editorial-program-schedule">Digital UPI</span>
              <h3 className="bank-col-heading">UPI Transfer Details</h3>
              <dl className="bank-dl">
                <div><dt>Beneficiary</dt><dd>{BANK_DETAILS.accountName}</dd></div>
                <div><dt>Accepted Apps</dt><dd>{BANK_DETAILS.acceptedModes}</dd></div>
                <div><dt>Confirmation</dt><dd>Proceed to the payment step to scan the official QR and save your UTR reference.</dd></div>
              </dl>
            </div>

            <div className="bank-info-col">
              <span className="editorial-program-schedule">Office Desk</span>
              <h3 className="bank-col-heading">Seva Assistance</h3>
              <dl className="bank-dl">
                <div><dt>Phone / WhatsApp</dt><dd>{TEMPLE_INFO.phone}</dd></div>
                <div><dt>Email</dt><dd>{TEMPLE_INFO.donationEmail}</dd></div>
                <div><dt>Office Hours</dt><dd>{TEMPLE_INFO.officeHours}</dd></div>
              </dl>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Donation;
