
import React, { useState, useEffect, useMemo } from 'react';
import { BloodGroup, BLOOD_GROUPS, Donor, DonorFormData, TN_CITIES } from './types';
import { storageService } from './services/storageService';
import BloodGroupCard from './components/BloodGroupCard';
import DonorForm from './components/DonorForm';
import DonorTable from './components/DonorTable';
import { COMPATIBILITY_MATRIX, Icons } from './constants';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'view' | 'add'>('view');
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup | 'ALL'>('ALL');
  const [selectedCity, setSelectedCity] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [donors, setDonors] = useState<Donor[]>([]);

  useEffect(() => {
    setDonors(storageService.getDonors());
  }, []);

  const filteredDonors = useMemo(() => {
    return donors.filter(d => {
      const matchGroup = selectedGroup === 'ALL' || d.bloodGroup === selectedGroup;
      const matchCity = selectedCity === 'ALL' || d.city === selectedCity;
      
      const query = searchQuery.toLowerCase().trim();
      const matchSearch = query === '' || 
        d.name.toLowerCase().includes(query) || 
        d.mobile.includes(query);
        
      return matchGroup && matchCity && matchSearch;
    });
  }, [donors, selectedGroup, selectedCity, searchQuery]);

  const groupCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    BLOOD_GROUPS.forEach(bg => {
      counts[bg] = donors.filter(d => {
        const matchCity = selectedCity === 'ALL' || d.city === selectedCity;
        return d.bloodGroup === bg && matchCity;
      }).length;
    });
    return counts;
  }, [donors, selectedCity]);

  const handleAddDonor = (data: DonorFormData) => {
    const newDonor: Donor = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
    };
    storageService.addDonor(newDonor);
    setDonors(storageService.getDonors());
    setActiveTab('view');
    alert("இரத்த கொடையாளர் வெற்றிகரமாக பதிவு செய்யப்பட்டார்! (Donor registered successfully!)");
  };

  const handleDeleteDonor = (id: string) => {
    if (window.confirm("Are you sure you want to remove this donor? (இந்த பதிவை நீக்க வேண்டுமா?)")) {
      storageService.deleteDonor(id);
      setDonors(storageService.getDonors());
    }
  };

  const resetFilters = () => {
    setSelectedCity('ALL');
    setSelectedGroup('ALL');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-24 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg shadow-red-100">
              <i className="fa-solid fa-droplet"></i>
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight leading-none uppercase">
                Tamil Nadu Blood Bank
              </h1>
              <span className="text-sm font-bold text-red-600">தமிழ்நாடு இரத்த வங்கி</span>
            </div>
          </div>
          <nav className="hidden md:flex gap-1 p-1 bg-slate-100 rounded-2xl">
            <button
              onClick={() => setActiveTab('view')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'view' ? 'bg-white text-red-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <i className="fa-solid fa-users mr-2"></i> கொடையாளர்கள் (View Donors)
            </button>
            <button
              onClick={() => setActiveTab('add')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'add' ? 'bg-white text-red-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <i className="fa-solid fa-plus mr-2"></i> புதிய பதிவு (Add Donor)
            </button>
          </nav>
          <div className="md:hidden flex gap-2">
             <button onClick={() => setActiveTab('view')} className={`p-3 rounded-xl ${activeTab === 'view' ? 'bg-red-50 text-red-600' : 'text-slate-400'}`}><i className="fa-solid fa-users"></i></button>
             <button onClick={() => setActiveTab('add')} className={`p-3 rounded-xl ${activeTab === 'add' ? 'bg-red-50 text-red-600' : 'text-slate-400'}`}><i className="fa-solid fa-plus"></i></button>
          </div>
        </div>
      </header>

      {/* Hero / Stats */}
      <div className="bg-red-600 py-10 mb-10 text-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-2">உயிர் துளி - இரத்த தானம் செய்வோம்!</h2>
            <p className="opacity-90 font-medium tracking-wide">Be a Hero, Donate Blood in Tamil Nadu Districts</p>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4">
        {activeTab === 'view' ? (
          <div className="space-y-10">
            {/* Filter Section */}
            <div className="flex flex-col lg:flex-row items-end gap-6 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <div className="flex-1 w-full">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">மாவட்டம் (District/City)</label>
                    <div className="relative">
                        <select 
                            value={selectedCity}
                            onChange={(e) => setSelectedCity(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 font-bold focus:ring-2 focus:ring-red-500 appearance-none outline-none"
                        >
                            <option value="ALL">All Tamil Nadu (அனைத்து மாவட்டங்கள்)</option>
                            {TN_CITIES.map(city => (
                                <option key={city} value={city}>{city}</option>
                            ))}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                            <i className="fa-solid fa-chevron-down"></i>
                        </div>
                    </div>
                </div>

                <div className="flex-1 w-full">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">தேடல் (Search Name/Mobile)</label>
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search by name or phone..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 pl-11 text-slate-800 font-medium focus:ring-2 focus:ring-red-500 outline-none"
                        />
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                            <i className="fa-solid fa-magnifying-glass"></i>
                        </div>
                    </div>
                </div>

                <div className="w-full lg:w-auto">
                    <button 
                        onClick={resetFilters}
                        className="w-full lg:w-auto px-6 py-3.5 bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                        <i className="fa-solid fa-arrow-rotate-left"></i>
                        Reset All
                    </button>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-9 gap-4">
              <button
                onClick={() => setSelectedGroup('ALL')}
                className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-1 ${
                  selectedGroup === 'ALL' 
                    ? 'bg-red-600 border-red-600 text-white shadow-lg shadow-red-100' 
                    : 'bg-white border-slate-100 hover:border-red-300 text-slate-600'
                }`}
              >
                <span className="text-sm font-bold">ALL</span>
                <span className="text-lg font-bold">{donors.filter(d => selectedCity === 'ALL' || d.city === selectedCity).length}</span>
              </button>
              {BLOOD_GROUPS.map(bg => (
                <BloodGroupCard
                  key={bg}
                  group={bg}
                  count={groupCounts[bg] || 0}
                  isSelected={selectedGroup === bg}
                  onClick={() => setSelectedGroup(bg)}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Table Section */}
              <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                    {selectedGroup === 'ALL' ? 'அனைத்து கொடையாளர்கள்' : `${selectedGroup} கொடையாளர்கள்`}
                    <span className="text-sm font-medium text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
                      {filteredDonors.length} found
                    </span>
                  </h2>
                </div>
                <DonorTable donors={filteredDonors} onDelete={handleDeleteDonor} />
              </div>

              {/* Sidebar Info Section */}
              <div className="space-y-6">
                {/* Tamil Nadu Resources */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-red-600">
                    <i className="fa-solid fa-map-location-dot"></i> TN Resources
                  </h3>
                  <div className="space-y-3">
                    <a href="https://www.tngovbloodbank.in/" target="_blank" rel="noopener noreferrer" className="block p-3 bg-slate-50 hover:bg-red-50 rounded-xl transition-colors border border-slate-100 group">
                      <p className="text-sm font-bold text-slate-800 group-hover:text-red-700">Govt Blood Bank Portal</p>
                      <p className="text-xs text-slate-500">Official TN Health Department</p>
                    </a>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Major TN Centers</p>
                      <ul className="text-xs text-slate-600 space-y-1">
                        <li>• Rajiv Gandhi Govt General Hospital, Chennai</li>
                        <li>• Stanley Medical College, Chennai</li>
                        <li>• GRH, Madurai</li>
                        <li>• CMCH, Coimbatore</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Compatibility Info */}
                {selectedGroup !== 'ALL' && (
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800">
                      <Icons.Info /> {selectedGroup} Compatibility
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Can Give To</p>
                        <div className="flex flex-wrap gap-2">
                          {COMPATIBILITY_MATRIX[selectedGroup].canGiveTo.map(g => (
                            <span key={g} className="px-3 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-lg border border-green-100">{g}</span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Can Receive From</p>
                        <div className="flex flex-wrap gap-2">
                          {COMPATIBILITY_MATRIX[selectedGroup].canReceiveFrom.map(g => (
                            <span key={g} className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-lg border border-blue-100">{g}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                  <h3 className="font-bold text-slate-800 mb-2">District Selection</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    You can filter donors by all 38 districts of Tamil Nadu using the district selector button above.
                    (38 மாவட்டங்களில் உள்ள கொடையாளர்களையும் நீங்கள் வடிகட்டலாம்.)
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto py-10">
            <div className="mb-6 text-center">
                <h2 className="text-2xl font-bold text-slate-800">பதிவு படிவம் (Registration Form)</h2>
                <p className="text-slate-500">Become a lifesaver in your city.</p>
            </div>
            <DonorForm onSubmit={handleAddDonor} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-slate-200 bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col items-center justify-center gap-4">
          <p className="text-slate-400 text-xs text-center leading-relaxed">
            © 2024 TAMIL NADU BLOOD BANK - தமிழ்நாடு இரத்த வங்கி.<br/>
            Saving lives, one drop at a time.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
