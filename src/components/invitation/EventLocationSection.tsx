'use client';

import React from 'react';
import { MapPin, ExternalLink, Phone } from 'lucide-react';

interface VenueData {
  nameKm: string;
  nameEn: string;
  addressKm: string;
  addressEn: string;
  mapUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  contactPhone?: string | null;
}

interface EventLocationSectionProps {
  locale?: string;
  venue?: VenueData;
}

export default function EventLocationSection({
  locale = 'km',
  venue,
}: EventLocationSectionProps) {
  const isKm = locale === 'km';

  const defaultVenue: VenueData = {
    nameKm: 'ភោជនីយដ្ឋាន មហាមង្គល',
    nameEn: 'Mohamongkol Restaurant',
    addressKm: 'ភូមិថ្មី ឃុំគោកធ្លកក្រោម ស្រុកជីក្រែង ខេត្តសៀមរាប',
    addressEn: 'Thmey Village, Kokthlokkrom Commune, Chikreng District, Siem Reap Province',
    mapUrl: 'https://maps.google.com/?q=Mohamongkol+Restaurant+Chikreng+Siem+Reap',
    latitude: 13.1284,
    longitude: 104.2412,
    contactPhone: '012 795 924',
  };

  const currentVenue = { ...defaultVenue, ...venue };
  const lat = currentVenue.latitude ?? 13.1284;
  const lng = currentVenue.longitude ?? 104.2412;

  // Single Google Maps Link (opens Google Maps App or Web)
  const googleMapsUrl = currentVenue.mapUrl || `https://maps.google.com/?q=${lat},${lng}`;
  const googleMapsEmbedUrl = `https://maps.google.com/maps?q=${lat},${lng}&hl=${isKm ? 'km' : 'en'}&z=15&output=embed`;

  // Only ONE primary contact phone number
  const singleContactPhone = currentVenue.contactPhone
    ? currentVenue.contactPhone.split('/')[0].trim()
    : '012 795 924';

  return (
    <section className="py-12 px-4 max-w-3xl mx-auto" id="location">
      <div className="bg-white/95 rounded-3xl p-6 sm:p-8 gold-border shadow-lg backdrop-blur-sm text-center">
        {/* Section Header */}
        <div className="inline-flex items-center justify-center p-3 rounded-full bg-[#8c1d40]/10 text-[#8c1d40] mb-3">
          <MapPin className="w-6 h-6 text-[#8c1d40]" />
        </div>
        <span className="block text-xs font-semibold tracking-widest text-[#b89726] uppercase">
          {isKm ? 'ទីតាំងប្រារព្ធពិធី' : 'EVENT VENUE'}
        </span>
        <h2 className={`text-2xl sm:text-3xl text-stone-800 mt-1 ${isKm ? 'font-khmer-moul' : 'font-serif-luxury font-bold'}`}>
          {isKm ? currentVenue.nameKm : currentVenue.nameEn}
        </h2>
        <div className="w-16 h-0.5 bg-[#d4af37] mx-auto mt-3"></div>
        <p className="text-xs sm:text-sm text-stone-600 font-khmer mt-2 max-w-lg mx-auto leading-relaxed">
          {isKm ? currentVenue.addressKm : currentVenue.addressEn}
        </p>

        {/* Simple & Clean Live Google Map */}
        <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] min-h-[280px] sm:min-h-[360px] rounded-2xl sm:rounded-3xl overflow-hidden border border-stone-200 shadow-sm bg-stone-100 my-6">
          <iframe
            title="Google Maps Location"
            src={googleMapsEmbedUrl}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-full"
          />
        </div>

        {/* Only ONE Button for Google Map */}
        <div className="flex items-center justify-center">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-khmer text-xs sm:text-sm font-bold text-white bg-[#8c1d40] hover:bg-[#731734] transition-all shadow-md hover:shadow-lg cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-[#d4af37]" />
            <span>{isKm ? 'បើកមើលក្នុង Google Maps' : 'Open in Google Maps'}</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>
        </div>

        {/* Only ONE Contact Phone Number */}
        {singleContactPhone && (
          <div className="mt-6 pt-5 border-t border-stone-100 flex items-center justify-center gap-2 text-xs sm:text-sm text-stone-600 font-khmer">
            <span className="font-semibold">{isKm ? 'ទំនាក់ទំនង ៖' : 'Contact:'}</span>
            <a
              href={`tel:${singleContactPhone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 font-mono font-bold text-stone-800 hover:text-[#8c1d40] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>{singleContactPhone}</span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
