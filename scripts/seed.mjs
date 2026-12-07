import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const prisma = new PrismaClient();

function sha256(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

async function main() {
  console.log('Seeding Khmer Wedding Database...');

  // 1. Create or update Admin User
  const passwordHash = await bcrypt.hash('Password123!', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@lyda-wedding.com' },
    update: {
      passwordHash,
      role: 'SUPER_ADMIN',
    },
    create: {
      email: 'admin@lyda-wedding.com',
      name: 'Wedding Administrator',
      passwordHash,
      role: 'SUPER_ADMIN',
    },
  });
  console.log('Admin user created:', adminUser.email);

  // 2. Create the Wedding Project for Dara & Lyda
  const weddingDate = new Date('2026-12-26T17:00:00+07:00');

  const themeConfig = JSON.stringify({
    primaryColor: '#D4AF37', // Gold
    secondaryColor: '#8C1D40', // Royal Maroon / Khmer Ruby
    accentColor: '#F5E6C8', // Champagne
    fontKhmer: 'Noto Serif Khmer',
    fontEnglish: 'Playfair Display',
    pattern: 'angkor-motif',
    enablePetals: true,
    enableMusicAutoplayPrompt: true,
  });

  const musicConfig = JSON.stringify({
    title: 'In Your Arms Again — Miles Laroque',
    artist: 'Miles Laroque',
    src: '/music/In Your Arms Again - Miles Laroque.mp3',
    autoplayOnOpen: true,
    defaultVolume: 0.75,
  });

  const settings = JSON.stringify({
    abaKhqr: {
      accountName: 'LYDA SAM',
      khrAccount: '019 809 376',
      usdAccount: '019 809 380',
      image: '/images/qr/aba_khqr.jpeg',
      deeplink: 'https://pay.ababank.com/oRF8/bvwe4bmz',
    },
    dressCode: {
      titleKm: 'សម្លៀកបំពាក់កិត្តិយស — កម្រងពណ៌ត្នោត',
      titleEn: 'Wedding Guest Dress Code — Brown Palette',
      descriptionKm: 'ពណ៌ដែលភ្ញៀវកិត្តិយសអាចជ្រើសរើសស្លៀកពាក់បាន ៖ Dark Brown, Chocolate Brown, Coffee Brown, Mocha Brown, Caramel Brown, Espresso Brown',
      descriptionEn: 'Colors your guests can wear: Dark Brown, Chocolate Brown, Coffee Brown, Mocha Brown, Caramel Brown, Espresso Brown',
      image: '/images/wedding/dress_code_palette.jpg',
      palette: [
        { nameEn: 'Dark Brown', nameKm: 'ត្នោតចាស់', hex: '#3A2F29', descEn: 'Deep, elegant brown', descKm: 'ពណ៌ត្នោតក្រម៉ៅដ៏ថ្លៃថ្នូរ' },
        { nameEn: 'Chocolate Brown', nameKm: 'ត្នោតសូកូឡា', hex: '#4D342F', descEn: 'Rich and luxurious', descKm: 'ពណ៌សម្បូរបែប និងប្រណិត' },
        { nameEn: 'Coffee Brown', nameKm: 'ត្នោតកាហ្វេ', hex: '#6E4E37', descEn: 'Classic coffee shade', descKm: 'ពណ៌គ្រាប់កាហ្វេបុរាណ ស្រទន់' },
        { nameEn: 'Mocha Brown', nameKm: 'ត្នោតម៉ូកា', hex: '#8B6F57', descEn: 'Soft, warm brown', descKm: 'ពណ៌ត្នោតស្រទន់ កក់ក្តៅ' },
        { nameEn: 'Caramel Brown', nameKm: 'ត្នោតការ៉ាមែល', hex: '#A77D55', descEn: 'Lighter brown option', descKm: 'ពណ៌ត្នោតស្រាលភ្លឺរលោង' },
        { nameEn: 'Espresso Brown', nameKm: 'ត្នោតអេសប្រេសសូ', hex: '#2E2017', descEn: 'Very dark, almost black-brown', descKm: 'ពណ៌ត្នោតក្រម៉ៅជិតខ្មៅ ថ្លៃថ្នូរ' },
      ],
    },
    contacts: [
      { name: 'អ្នកសម្របសម្រួលមង្គលការ (Coordination)', phone: '012 795 924' },
      { name: 'ទំនាក់ទំនងទូទៅ (Information)', phone: '097 7457 567' },
      { name: 'ទទួលភ្ញៀវ (Reception)', phone: '078 23 04 95' },
    ],
  });

  const wedding = await prisma.wedding.upsert({
    where: { slug: 'dara-lyda-2026' },
    update: {
      title: 'សិរីមង្គលអាពាហ៍ពិពាហ៍ តារ៉ាឌួង & សំ លីដា',
      brideNameKm: 'សំ លីដា',
      brideNameEn: 'Sam Lyda',
      groomNameKm: 'ភួងបុប្ផា តារ៉ាឌួង',
      groomNameEn: 'Phoungbopha Daradouang',
      brideParentsKm: 'លោក សំ មុនី និងអ្នកស្រី អ៊ុក សុធី',
      brideParentsEn: 'Mr. SAM MONY & Mrs. OUK SOTHY',
      groomParentsKm: 'អ្នកស្រី ឌៀប បុទុម',
      groomParentsEn: 'Mrs. DIEP BOTOMM',
      weddingDate,
      timeZone: 'Asia/Phnom_Penh',
      defaultLocale: 'km',
      enabledLocales: 'km,en',
      themeConfig,
      musicConfig,
      settings,
      publicationStatus: 'PUBLISHED',
    },
    create: {
      ownerId: adminUser.id,
      slug: 'dara-lyda-2026',
      title: 'សិរីមង្គលអាពាហ៍ពិពាហ៍ តារ៉ាឌួង & សំ លីដា',
      brideNameKm: 'សំ លីដា',
      brideNameEn: 'Sam Lyda',
      groomNameKm: 'ភួងបុប្ផា តារ៉ាឌួង',
      groomNameEn: 'Phoungbopha Daradouang',
      brideParentsKm: 'លោក សំ មុនី និងអ្នកស្រី អ៊ុក សុធី',
      brideParentsEn: 'Mr. SAM MONY & Mrs. OUK SOTHY',
      groomParentsKm: 'អ្នកស្រី ឌៀប បុទុម',
      groomParentsEn: 'Mrs. DIEP BOTOMM',
      weddingDate,
      timeZone: 'Asia/Phnom_Penh',
      defaultLocale: 'km',
      enabledLocales: 'km,en',
      themeConfig,
      musicConfig,
      settings,
      publicationStatus: 'PUBLISHED',
    },
  });
  console.log('Wedding record ready:', wedding.slug);

  // 3. Themes
  const templates = [
    { key: 'khmer-gold', config: { name: 'Traditional Khmer Gold', color: '#D4AF37' } },
    { key: 'luxury-champagne', config: { name: 'Luxury Champagne & White', color: '#E8D5B5' } },
    { key: 'romantic-floral', config: { name: 'Enchanted Romantic Floral', color: '#C86D7E' } },
    { key: 'emerald-khmer', config: { name: 'Royal Emerald & Gold', color: '#097969' } },
    { key: 'minimal-modern', config: { name: 'Clean Minimal Modern', color: '#2B2D42' } },
    { key: 'red-gold', config: { name: 'Auspicious Red & Gold', color: '#A11D33' } },
  ];

  for (const t of templates) {
    await prisma.invitationTheme.upsert({
      where: {
        weddingId_templateKey: {
          weddingId: wedding.id,
          templateKey: t.key,
        },
      },
      update: { configuration: JSON.stringify(t.config) },
      create: {
        weddingId: wedding.id,
        templateKey: t.key,
        configuration: JSON.stringify(t.config),
      },
    });
  }

  // 4. Venues (idempotent: keep a single primary venue)
  await prisma.venue.deleteMany({ where: { weddingId: wedding.id } });
  const venue = await prisma.venue.create({
    data: {
      weddingId: wedding.id,
      nameKm: 'ភោជនីយដ្ឋាន មហាមង្គល',
      nameEn: 'Mohamongkol Restaurant',
      addressKm: 'ភូមិថ្មី ឃុំគោកធ្លកក្រោម ស្រុកជីក្រែង ខេត្តសៀមរាប',
      addressEn: 'Thmey Village, Kokthlokkrom Commune, Chikreng District, Siem Reap Province',
      mapUrl: 'https://maps.google.com/?q=Mohamongkol+Restaurant+Chikreng+Siem+Reap',
      latitude: 13.1284,
      longitude: 104.2412,
      contactPhone: '012 795 924 / 097 7457 567 / 078 23 04 95',
    },
  });

  // 5. Wedding Events / Ceremony Schedule (idempotent)
  await prisma.weddingEvent.deleteMany({ where: { weddingId: wedding.id } });
  const events = [
    {
      titleKm: 'ពិធីហែជំនួន',
      titleEn: 'Groom Procession (Hae Chomnuon)',
      descriptionKm: 'ជួបជុំភ្ញៀវកិត្តិយស ដើម្បីរៀបចំពិធីហែជំនួនតាមប្រពៃណីខ្មែរ',
      descriptionEn: 'Gathering of honored guests for the traditional Khmer groom procession.',
      startAt: new Date('2026-12-26T06:30:00+07:00'),
      endAt: new Date('2026-12-26T07:00:00+07:00'),
      sortOrder: 1,
    },
    {
      titleKm: 'ពិធីរាប់ផ្លែឈើ',
      titleEn: 'Fruit Offering & Presentation Ceremony',
      descriptionKm: 'ពិធីរាប់ផ្លែឈើ និងរៀបចំគ្រឿងដង្វាយជូនមាតាបិតា និងចាស់ទុំ',
      descriptionEn: 'Traditional counting and presentation of auspicious fruits and ceremonial gifts to the elders.',
      startAt: new Date('2026-12-26T07:00:00+07:00'),
      endAt: new Date('2026-12-26T07:30:00+07:00'),
      sortOrder: 2,
    },
    {
      titleKm: 'ពិសាអាហារពេលព្រឹក',
      titleEn: 'Morning Breakfast Refreshments',
      descriptionKm: 'អញ្ជើញភ្ញៀវកិត្តិយសពិសាអាហារពេលព្រឹក និងភេសជ្ជៈ',
      descriptionEn: 'Honored guests are cordially invited to enjoy morning breakfast and refreshments.',
      startAt: new Date('2026-12-26T07:30:00+07:00'),
      endAt: new Date('2026-12-26T08:30:00+07:00'),
      sortOrder: 3,
    },
    {
      titleKm: 'ពិធីកាត់សក់បង្កក់សិរី',
      titleEn: 'Hair Cutting Cleansing Ceremony',
      descriptionKm: 'ពិធីកាត់សក់បង្កក់សិរីជូនគូស្វាមីភរិយាថ្មី ដើម្បីទទួលសិរីសួស្តី និងជ័យមង្គល',
      descriptionEn: 'Symbolic hair-cutting ritual signifying purity, new beginnings, and auspicious blessings.',
      startAt: new Date('2026-12-26T08:30:00+07:00'),
      endAt: new Date('2026-12-26T10:00:00+07:00'),
      sortOrder: 4,
    },
    {
      titleKm: 'ពិធីសូត្រមន្តចម្រើនព្រះបរិត្ត',
      titleEn: 'Monk Blessing Ceremony',
      descriptionKm: 'និមន្តព្រះសង្ឃសូត្រមន្តចម្រើនព្រះបរិត្ត និងប្រោះព្រំទឹកមន្តសិរីមង្គល',
      descriptionEn: 'Buddhist monks chant sacred blessings for harmony, longevity, and prosperity.',
      startAt: new Date('2026-12-26T10:00:00+07:00'),
      endAt: new Date('2026-12-26T11:00:00+07:00'),
      sortOrder: 5,
    },
    {
      titleKm: 'ពិធីសំពះផ្ទឹម និងសែនចងដៃ',
      titleEn: 'Knot-Tying & Blessing Ceremony',
      descriptionKm: 'ពិធីសំពះផ្ទឹម បង្វិលពពិល និងសែនចងដៃប្រសិទ្ធពរជ័យជូនគូស្វាមីភរិយាថ្មី',
      descriptionEn: 'Sacred knot-tying, Popil candle passing, and heartfelt blessings from family and elders.',
      startAt: new Date('2026-12-26T11:00:00+07:00'),
      endAt: new Date('2026-12-26T12:30:00+07:00'),
      sortOrder: 6,
    },
    {
      titleKm: 'ពិធីពិសាភោជនាហារថ្ងៃត្រង់',
      titleEn: 'Wedding Luncheon Banquet',
      descriptionKm: 'សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយសពិសាភោជនាហារថ្ងៃត្រង់ដោយមេត្រីភាព',
      descriptionEn: 'Honored guests are warmly invited to enjoy the celebratory wedding luncheon.',
      startAt: new Date('2026-12-26T12:30:00+07:00'),
      endAt: new Date('2026-12-26T15:00:00+07:00'),
      sortOrder: 7,
    },
    {
      titleKm: 'ពិធីពិសាភោជនាហារ និងរាំលេងកម្សាន្ត',
      titleEn: 'Wedding Reception & Evening Banquet',
      descriptionKm: 'សូមគោរពអញ្ជើញឯកឧត្តម លោកជំទាវ លោក លោកស្រី ភ្ញៀវកិត្តិយស ពិសាភោជនាហារ និងរាំលេងកម្សាន្តដោយមេត្រីភាព',
      descriptionEn: 'Grand evening reception, celebratory dinner banquet, and festive music dancing.',
      startAt: new Date('2026-12-26T17:00:00+07:00'),
      endAt: new Date('2026-12-26T22:00:00+07:00'),
      sortOrder: 8,
    },
  ];

  for (const ev of events) {
    await prisma.weddingEvent.create({
      data: {
        weddingId: wedding.id,
        venueId: venue.id,
        ...ev,
      },
    });
  }

  // 6. Media Assets (Pre-Wedding Photos)
  await prisma.mediaAsset.deleteMany({ where: { weddingId: wedding.id } });

  const photos = [
    // Curated initial 6 matching the reference mosaic layout (portrait/landscape based on photo)
    { url: '/images/wedding/IMG_3382.JPG', altKm: 'រូបថតគូស្នេហ៍ក្នុងឈុតប្រពៃណីខ្មែរពណ៌មាស', altEn: 'Couple in royal Khmer traditional golden attire', sort: 1 }, // Left Top: Portrait
    { url: '/images/wedding/IMG_3694.JPG', altKm: 'ភាពស្រស់ស្អាតនៃទំនៀមទម្លាប់ខ្មែរ', altEn: 'Beauty of Cambodian traditions', sort: 2 }, // Right Top: Landscape
    { url: '/images/wedding/IMG_3388.JPG', altKm: 'ស្នាមញញឹមដ៏ស្រស់បំព្រងរបស់គូស្វាមីភរិយាថ្មី', altEn: 'Radiant smiles of the bride and groom', sort: 3 }, // Left Middle: Landscape
    { url: '/images/wedding/IMG_3385.JPG', altKm: 'កូនកំលោះ និងកូនក្រមុំក្នុងឈុតហូលផាមួងខ្មែរ', altEn: 'Bride and groom in exquisite Khmer silk', sort: 4 }, // Right Middle: Tall Portrait
    { url: '/images/wedding/IMG_3390.JPG', altKm: 'ភាពថ្លៃថ្នូរ និងសេចក្តីស្រឡាញ់ដ៏បរិសុទ្ធ', altEn: 'Timeless elegance of the wedding couple', sort: 5 }, // Left Bottom: Portrait
    { url: '/images/wedding/IMG_3389.JPG', altKm: 'បរិយាកាសធម្មជាតិ និងស្នេហាដ៏ផ្អែមល្ហែម', altEn: 'Romantic embrace in lush nature', sort: 6 }, // Right Bottom: Portrait

    // Additional collection (all portrait orientation)
    { url: '/images/wedding/IMG_3391.JPG', altKm: 'ភាពកក់ក្តៅ និងសុភមង្គលក្នុងថ្ងៃមង្គល', altEn: 'Warmth and joy in pre-wedding shoot', sort: 7 },
    { url: '/images/wedding/IMG_3689.JPG', altKm: 'កូនក្រមុំដ៏ស្រស់សោភា សំ លីដា', altEn: 'Beautiful bride Sam Lyda', sort: 8 },
    { url: '/images/wedding/IMG_3691.JPG', altKm: 'កូនកំលោះ និងកូនក្រមុំជាមួយភួងផ្កាផ្កាឈូក', altEn: 'Couple with sacred lotus bouquet', sort: 9 },
    { url: '/images/wedding/IMG_3692.JPG', altKm: 'ក្រសែភ្នែកពោរពេញដោយក្តីស្រឡាញ់', altEn: 'Loving gaze of the bride and groom', sort: 10 },
    { url: '/images/wedding/IMG_3693.JPG', altKm: 'អនុស្សាវរីយ៍ដ៏ផ្អែមល្ហែម និងមនោសញ្ចេតនាជ្រាលជ្រៅ', altEn: 'Sweet memories and deep devotion', sort: 11 },
    { url: '/images/wedding/IMG_3695.JPG', altKm: 'ដំណើរឆ្ពោះទៅកាន់អនាគតដ៏រុងរឿងជាមួយគ្នា', altEn: 'Walking into a bright future together', sort: 12 },
  ];

  for (const p of photos) {
    await prisma.mediaAsset.create({
      data: {
        weddingId: wedding.id,
        assetType: 'PHOTO',
        url: p.url,
        altTextKm: p.altKm,
        altTextEn: p.altEn,
        sortOrder: p.sort,
      },
    });
  }

  // 7. Guest Groups (idempotent: find or create by name)
  async function findOrCreateGroup(name, description) {
    const existing = await prisma.guestGroup.findFirst({
      where: { weddingId: wedding.id, name },
    });
    if (existing) return existing;
    return prisma.guestGroup.create({
      data: { weddingId: wedding.id, name, description },
    });
  }

  const groupVIP = await findOrCreateGroup('VIP ភ្ញៀវកិត្តិយស', 'VIP distinguished guests and dignitaries');
  const groupFamily = await findOrCreateGroup('គ្រួសារ និងសាច់ញាតិ', 'Family members and relatives');
  const groupFriends = await findOrCreateGroup('មិត្តភក្តិជិតស្និទ្ធ', 'Close friends & schoolmates');
  const groupColleagues = await findOrCreateGroup('សហការី និងដៃគូការងារ', 'Colleagues and work partners');

  // 8. Guests with Personalized Tokens & RSVPs
  const sampleGuests = [
    {
      nameKm: 'ឯកឧត្តម លោក វិបុល ទេព',
      nameEn: 'H.E. Vibol Tep',
      phone: '012 888 999',
      email: 'vibol.tep@example.com',
      groupId: groupVIP.id,
      maxAttendees: 2,
      token: 'vibol-tep-vip',
      rsvpStatus: 'ATTENDING',
      attendeeCount: 2,
      rsvpMsg: 'សូមជូនពរក្មួយទាំងពីរទទួលបានសុភមង្គលពេញមួយជីវិត!',
      checkedIn: true,
    },
    {
      nameKm: 'លោក ម៉េង សុខា និងភរិយា',
      nameEn: 'Mr. Meng Sokha & Spouse',
      phone: '017 334 455',
      email: 'sokha.meng@example.com',
      groupId: groupFamily.id,
      maxAttendees: 4,
      token: 'sokha-meng-family',
      rsvpStatus: 'ATTENDING',
      attendeeCount: 3,
      rsvpMsg: 'គ្រួសារយើងខ្ញុំនឹងទៅចូលរួមដោយក្តីរីករាយបំផុត!',
      checkedIn: false,
    },
    {
      nameKm: 'កញ្ញា ចាន់ បុប្ផា',
      nameEn: 'Ms. Chan Bopha',
      phone: '098 776 655',
      email: 'bopha.chan@example.com',
      groupId: groupFriends.id,
      maxAttendees: 2,
      token: 'bopha-chan',
      rsvpStatus: 'ATTENDING',
      attendeeCount: 1,
      rsvpMsg: 'Congratulations Lyda! So happy for you two!',
      checkedIn: true,
    },
    {
      nameKm: 'លោក ភោគ សុវណ្ណ',
      nameEn: 'Mr. Phouk Sovann',
      phone: '011 223 344',
      email: 'sovann.p@example.com',
      groupId: groupColleagues.id,
      maxAttendees: 2,
      token: 'sovann-phouk',
      rsvpStatus: 'UNDECIDED',
      attendeeCount: 1,
      rsvpMsg: 'កំពុងសម្រួលកាលវិភាគ នឹងបញ្ជាក់ជូនវិញ!',
      checkedIn: false,
    },
    {
      nameKm: 'អ្នកនាង កែវ រតនា',
      nameEn: 'Mrs. Keo Rathana',
      phone: '092 112 233',
      email: 'rathana.k@example.com',
      groupId: groupFriends.id,
      maxAttendees: 2,
      token: 'rathana-keo',
      rsvpStatus: 'DECLINED',
      attendeeCount: 0,
      rsvpMsg: 'សូមអភ័យទោសដែលជាប់បេសកកម្មក្រៅប្រទេស ជូនពរប្អូនទាំងពីរមានសុភមង្គល!',
      checkedIn: false,
    },
    {
      nameKm: 'លោក ដារ៉ា និងកញ្ញា ចិន្តា',
      nameEn: 'Mr. Dara & Ms. Chenda',
      phone: '070 998 877',
      email: 'chenda.dara@example.com',
      groupId: groupFriends.id,
      maxAttendees: 2,
      token: 'dara-chenda',
      rsvpStatus: 'ATTENDING',
      attendeeCount: 2,
      rsvpMsg: 'ជូនពរគូស្វាមីភរិយាថ្មីស្រឡាញ់គ្នារហូតដល់ចាស់កោងខ្នង!',
      checkedIn: false,
    },
  ];

  for (const g of sampleGuests) {
    let guest = await prisma.guest.findFirst({
      where: { weddingId: wedding.id, email: g.email },
    });
    if (!guest) {
      guest = await prisma.guest.create({
        data: {
          weddingId: wedding.id,
          nameKm: g.nameKm,
          nameEn: g.nameEn,
          phone: g.phone,
          email: g.email,
          guestGroupId: g.groupId,
          maxAttendees: g.maxAttendees,
          preferredLocale: 'km',
        },
      });
    }

    const invitation = await prisma.invitation.upsert({
      where: { token: g.token },
      update: {
        tokenHash: sha256(g.token),
        status: 'ACTIVE',
      },
      create: {
        weddingId: wedding.id,
        guestId: guest.id,
        token: g.token,
        tokenHash: sha256(g.token),
        status: 'ACTIVE',
      },
    });

    // RSVP
    const existingRsvp = await prisma.rSVP.findFirst({
      where: { invitationId: invitation.id },
    });
    if (!existingRsvp) {
      await prisma.rSVP.create({
        data: {
          weddingId: wedding.id,
          invitationId: invitation.id,
          guestName: g.nameKm,
          attendanceStatus: g.rsvpStatus,
          attendeeCount: g.attendeeCount,
          mealPreference: 'General Banquet / ម្ហូបការប្រពៃណី',
          message: g.rsvpMsg,
        },
      });
    }

    // CheckIn if attended
    if (g.checkedIn) {
      const existingCheckIn = await prisma.checkIn.findFirst({
        where: { invitationId: invitation.id },
      });
      if (!existingCheckIn) {
        await prisma.checkIn.create({
          data: {
            weddingId: wedding.id,
            invitationId: invitation.id,
            guestId: guest.id,
            attendeeCount: g.attendeeCount,
            checkedInBy: 'Wedding Reception Desk',
          },
        });
      }
    }

    // Message delivery record (idempotent)
    const existingDelivery = await prisma.messageDelivery.findFirst({
      where: { weddingId: wedding.id, invitationId: invitation.id, channel: 'TELEGRAM' },
    });
    if (!existingDelivery) {
      await prisma.messageDelivery.create({
        data: {
          weddingId: wedding.id,
          invitationId: invitation.id,
          channel: 'TELEGRAM',
          status: 'SENT',
        },
      });
    }
  }

  // 9. Wishes Guestbook Entries (idempotent)
  const wishes = [
    { guestName: 'លោក វិបុល ទេព', relationship: 'VIP', message: 'សូមជូនពរគូស្វាមីភរិយាថ្មី ជួបតែសុភមង្គល វិបុលភាព និងសុខដុមរមនាតរៀងទៅ!' },
    { guestName: 'Sokha Meng', relationship: 'Family', message: 'May your union be blessed with endless laughter, warmth, and prosperous blessings!' },
    { guestName: 'Bopha Chan', relationship: 'Close Friend', message: 'Happy wedding Dara & Lyda! Both of you look so wonderful together!' },
  ];

  for (const w of wishes) {
    const existingWish = await prisma.wishesGuestbook.findFirst({
      where: { weddingId: wedding.id, guestName: w.guestName, message: w.message },
    });
    if (!existingWish) {
      await prisma.wishesGuestbook.create({
        data: {
          weddingId: wedding.id,
          ...w,
        },
      });
    }
  }

  // 10. Audit Log
  await prisma.auditLog.create({
    data: {
      weddingId: wedding.id,
      actorId: adminUser.id,
      action: 'WEDDING_INITIALIZED',
      entityType: 'WEDDING',
      entityId: wedding.id,
      metadata: JSON.stringify({ message: 'Wedding platform initial database seed completed successfully' }),
    },
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
