export const initialPackages = [
  {
    id: "pkg-1",
    name: "Kasol Kheerganga Trek",
    destination: "Himachal Pradesh",
    packageType: "Trekking & Camping",
    duration: "5 Days / 2 Nights",
    durationDetail: "Delhi to Delhi, incl. 2 overnight bus journeys",
    price: 6499,
    originalPrice: 8999,
    shortDescription: "Scenic trek through Parvati Valley pine forests, waterfalls, cafe hopping in Kasol, and camping by hot sulfur springs at Kheerganga.",
    description: "Escape to the magical Parvati Valley on an unforgettable journey. Stroll through the hippie cafes of Kasol and Chalal bridge, take in majestic alpine vistas, and embark on a rewarding trek through lush coniferous forests and gushing streams to reach Kheerganga. Soak your tired muscles in the natural hot springs under a star-lit mountain sky.",
    status: "Active",
    featured: true,
    bestTime: "April to November",
    groupSize: "4 - 15",
    difficulty: "Moderate",
    altitude: "Kasol 1,580m | Kheerganga 2,960m",
    trekDistance: "24–26 km round trip",
    tags: ["Trek", "Parvati Valley", "Camping", "Hot Springs", "Popular"],
    images: [
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=80"
    ],
    itinerary: [
      { day: "Day 0", title: "Delhi to Kasol", details: "Overnight journey; board at Majnu Ka Tilla, meet Trip Captain." },
      { day: "Day 1", title: "Kasol Arrival", details: "Check-in, explore Chalal bridge, cafe hopping, hippie vibes; trek briefing in evening." },
      { day: "Day 2", title: "Kheerganga Trek", details: "Drive to Barshaini Dam, trek through forests & waterfalls to Kheerganga; overnight camping." },
      { day: "Day 3", title: "Manikaran Hot Springs", details: "Trek down, visit Manikaran Sahib Gurudwara & hot springs, overnight bus to Delhi." },
      { day: "Day 4", title: "Delhi Arrival", details: "Trip ends early morning." }
    ],
    inclusions: [
      "2 nights accommodation (1 hotel in Kasol, 1 camp in Rudranag/Kheerganga)",
      "4 meals included (Breakfast & Dinners)",
      "Delhi to Delhi AC Semi-Sleeper Volvo transfers",
      "Experienced trek leader and local mountain guide",
      "Campfire and music evening (subject to weather)"
    ],
    exclusions: [
      "GST (5%) charged extra",
      "Personal expenses, cafe orders, and tips",
      "Trekking gear rental (poncho, headlamp, trekking poles)",
      "Travel or medical insurance"
    ],
    importantNotes: [
      "Altitude: Kasol 1,580m | Kheerganga 2,960m; trek distance 24–26 km round trip.",
      "Difficulty: Moderate — suitable for beginners with basic fitness.",
      "Best time: April to November.",
      "Carry valid government ID proof, basic first-aid, poncho and trekking shoes."
    ]
  },
  {
    id: "pkg-2",
    name: "Manali Jispa",
    destination: "Himachal Pradesh",
    packageType: "Road Trip & Overland",
    duration: "5 Days / 2 Nights",
    durationDetail: "Delhi to Delhi, incl. overnight bus journeys",
    price: 8499,
    originalPrice: 11499,
    shortDescription: "Traverse Atal Tunnel into Lahaul Valley, explore high-altitude Baralacha La pass, Sissu waterfalls, and serene riverside camps at Jispa.",
    description: "An awe-inspiring overland road journey taking you past Solang Valley and through the engineering marvel Atal Tunnel straight into the rugged, stark moonscapes of Lahaul. Stand in awe of snow-capped peaks at Baralacha La and unwind beside the Bhaga River in Jispa.",
    status: "Active",
    featured: false,
    bestTime: "May to October",
    groupSize: "2 - 12",
    difficulty: "Easy to Moderate",
    altitude: "Jispa ~3,200m | Baralacha La 4,890m",
    trekDistance: "N/A (Road Trip)",
    tags: ["Lahaul", "Atal Tunnel", "Baralacha La", "Jispa", "Road Trip"],
    images: [
      "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80"
    ],
    itinerary: [
      { day: "Day 0", title: "Delhi to Manali", details: "Overnight journey by AC Volvo bus." },
      { day: "Day 1", title: "Manali Arrival", details: "Hadimba Temple, Van Vihar, Old Manali cafes, Mall Road." },
      { day: "Day 2", title: "Drive to Jispa via Atal Tunnel", details: "Explore Baralacha La; overnight riverside camping in Jispa (3,200m)." },
      { day: "Day 3", title: "Drive to Manali via Sissu Village", details: "Visit Sissu waterfall; depart for Delhi overnight." },
      { day: "Day 4", title: "Delhi Arrival", details: "Trip ends early morning." }
    ],
    inclusions: [
      "2 nights accommodation on sharing basis (1 hotel Manali, 1 camp Jispa)",
      "Meals as per plan (Breakfast and Dinners)",
      "Delhi to Delhi transportation via Volvo and local SUV/Tempo Traveler",
      "Driver allowances, toll taxes, and parking fees"
    ],
    exclusions: [
      "GST (5%) charged extra",
      "Personal expenses, entry tickets to monuments",
      "Travel insurance",
      "Activities like river rafting, paragliding"
    ],
    importantNotes: [
      "Jispa altitude ~3,200m; expect cold nights even in summer — pack warm layers.",
      "Road can be affected by weather/snow on Manali-Leh highway; itinerary is flexible.",
      "Carry valid photo ID."
    ]
  },
  {
    id: "pkg-3",
    name: "Manali Leh Srinagar",
    destination: "Ladakh",
    packageType: "Road Trip & Overland",
    duration: "11 Days / 9 Nights",
    durationDetail: "Delhi to Srinagar, one-way overland circuit",
    price: 32999,
    originalPrice: 38999,
    shortDescription: "The ultimate Himalayan overland expedition crossing Khardung La, Pangong Tso, Nubra Valley, Turtuk, Kargil, and finishing in Kashmir valley.",
    description: "The crown jewel of Indian road trips. Drive from lush green Himachal through world's highest motorable passes, across vast high-altitude plains, turquoise blue saltwater lakes, sand dunes in Nubra, historic Kargil, into the paradise of Kashmir.",
    status: "Active",
    featured: true,
    bestTime: "May to September",
    groupSize: "6 - 16",
    difficulty: "Demanding Overland",
    altitude: "Max ~5,300m at Khardung La",
    trekDistance: "N/A (Expedition)",
    tags: ["Ladakh", "Pangong", "Nubra", "Turtuk", "Overland", "Bucket List"],
    images: [
      "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=80"
    ],
    itinerary: [
      { day: "Day 0", title: "Delhi to Manali", details: "Overnight journey." },
      { day: "Day 1", title: "Manali Arrival", details: "Acclimatization day at leisure." },
      { day: "Day 2", title: "Manali to Sarchu", details: "Via Atal Tunnel & Baralacha La." },
      { day: "Day 3", title: "Sarchu to Leh", details: "Via Gata Loops, Pang & Moore Plains." },
      { day: "Day 4", title: "Leh to Nubra Valley", details: "Via Khardung La; Hunder arrival & camel safari." },
      { day: "Day 5", title: "Turtuk Excursion", details: "Day trip to India's last village, back to Hunder." },
      { day: "Day 6", title: "Nubra to Pangong Tso", details: "Via Shyok Valley; camping near lake." },
      { day: "Day 7", title: "Pangong to Leh", details: "Via Chang La, Thiksey monastery." },
      { day: "Day 8", title: "Leh to Kargil", details: "Via Pathar Sahib Gurudwara, Lamayuru monastery." },
      { day: "Day 9", title: "Kargil to Srinagar", details: "Via Drass War Memorial, Zojila Pass, Sonamarg." },
      { day: "Day 10", title: "Departure from Srinagar", details: "Trip ends." }
    ],
    inclusions: [
      "9 nights accommodation on sharing basis across hotels & alpine camps",
      "Inner Line / Protected Area Permits for Ladakh & Turtuk",
      "Overland SUV/Tempo Traveler with experienced mountain driver",
      "Daily breakfast & dinner",
      "First aid kit and oxygen cylinder in vehicle"
    ],
    exclusions: [
      "GST extra (5%)",
      "Flights to Delhi / from Srinagar",
      "Camel rides, river rafting, entry tickets",
      "Personal expenses & insurance"
    ],
    importantNotes: [
      "High-altitude overland circuit (max 5,300m at Khardung La); acclimatization is essential.",
      "Turtuk & Nubra require permits (arranged by operator; carry extra passport photos/IDs).",
      "Carry motion-sickness medicines and multi-layer warm woolens."
    ]
  },
  {
    id: "pkg-4",
    name: "Kashmir 6 Days 5 Nights",
    destination: "Jammu & Kashmir",
    packageType: "Family & Honeymoon",
    duration: "6 Days / 5 Nights",
    durationDetail: "Srinagar to Srinagar, fly-in/fly-out",
    price: 18999,
    originalPrice: 24999,
    shortDescription: "Experience the heaven on earth with Dal Lake Shikara rides, Gulmarg Gondola, Sonamarg Thajiwas Glacier, and scenic Pahalgam valleys.",
    description: "Discover the breathtaking beauty of Kashmir. From the iconic Mughal Gardens and houseboats of Dal Lake to the snow peaks of Gulmarg and meadows of Pahalgam, experience true warmth, Kashmiri hospitality, and captivating scenery.",
    status: "Active",
    featured: true,
    bestTime: "April to October",
    groupSize: "2 - 10",
    difficulty: "Easy",
    altitude: "Srinagar 1,585m | Gulmarg 2,650m",
    trekDistance: "N/A (Leisure)",
    tags: ["Kashmir", "Dal Lake", "Gulmarg", "Pahalgam", "Honeymoon", "Scenic"],
    images: [
      "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=80"
    ],
    itinerary: [
      { day: "Day 1", title: "Arrive at Srinagar", details: "Mughal Gardens sightseeing (Shalimar Bagh, Nishat Bagh, Chashmashahi)." },
      { day: "Day 2", title: "Visit Gulmarg", details: "Cable car (Gondola) ride, alpine scenery, snow activities." },
      { day: "Day 3", title: "Srinagar to Sonamarg and back", details: "Thajiwas Glacier views, Sindh river valley." },
      { day: "Day 4", title: "Srinagar to Pahalgam", details: "Valley of Shepherds, Betaab Valley, Aru meadows." },
      { day: "Day 5", title: "Pahalgam to Srinagar", details: "Shikara ride on Dal Lake, stay in traditional houseboat." },
      { day: "Day 6", title: "Departure", details: "Airport transfer; trip ends." }
    ],
    inclusions: [
      "5 nights hotel & houseboat accommodation with breakfast and dinner",
      "Private dedicated vehicle for all transfers and sightseeing",
      "1 Hour Shikara ride on Dal Lake",
      "Toll taxes, parking, and driver allowances"
    ],
    exclusions: [
      "Airfare to/from Srinagar",
      "Gondola tickets in Gulmarg and pony rides in Pahalgam",
      "Entry fees to Mughal Gardens and monuments",
      "GST (5%)"
    ],
    importantNotes: [
      "Fly into and out of Srinagar airport.",
      "Gondola tickets must be booked well in advance online.",
      "Even in summer, evenings in Gulmarg & Pahalgam can be chilly; carry light woolens."
    ]
  },
  {
    id: "pkg-5",
    name: "Winter Spiti",
    destination: "Himachal Pradesh",
    packageType: "Adventure & Winter Expedition",
    duration: "9 Days / 6 Nights",
    durationDetail: "Delhi to Delhi overland via Shimla-Kinnaur route",
    price: 21999,
    originalPrice: 28999,
    shortDescription: "Witness the legendary white wonderland of frozen Spiti Valley, Key Monastery, Chicham Bridge, and Hikkim's highest post office.",
    description: "An adventurous expedition into Spiti's winter realm. Experience frozen waterfalls, snow leopards' territory, high-altitude villages draped in white, and Tibetan Buddhist monasteries standing resilient against harsh winter elements.",
    status: "Active",
    featured: false,
    bestTime: "November to February",
    groupSize: "4 - 12",
    difficulty: "Challenging",
    altitude: "Kaza 3,800m | Komic 4,587m",
    trekDistance: "N/A",
    tags: ["Winter", "Spiti", "Snow", "Key Monastery", "Expedition"],
    images: [
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80"
    ],
    itinerary: [
      { day: "Day 0", title: "Delhi to Shimla", details: "Overnight journey." },
      { day: "Day 1", title: "Shimla to Sarahan", details: "Visit Bhimakali Temple." },
      { day: "Day 2", title: "Sarahan to Chitkul", details: "Explore India's last inhabited village." },
      { day: "Day 3", title: "Chitkul to Tabo", details: "Via Khab Sangam, Nako & Gue mummy village." },
      { day: "Day 4", title: "Tabo to Kaza", details: "Explore Dhankar, Langza, Komic & Hikkim." },
      { day: "Day 5", title: "Key Monastery & Chicham", details: "Chicham Bridge & Kibber, chill evening in Kaza." },
      { day: "Day 6", title: "Kaza to Kalpa", details: "Via Reckong Peo with views of Kinner Kailash." },
      { day: "Day 7", title: "Kalpa to Shimla", details: "Depart for Delhi." },
      { day: "Day 8", title: "Delhi Arrival", details: "Trip ends." }
    ],
    inclusions: [
      "6 nights accommodation on sharing basis (homestays & heated guesthouses)",
      "Breakfast and dinners included",
      "4x4 or high ground clearance vehicle with snow chains",
      "Experienced local captain & mountain driver"
    ],
    exclusions: [
      "GST (5%)",
      "Personal thermal wear and snow gear rental",
      "Unforeseen road blockage expenses",
      "Travel insurance"
    ],
    importantNotes: [
      "Winter temperatures can plunge to -15°C to -25°C. Heavy thermal layers and proper boots are mandatory.",
      "Dry pit toilets are standard in winter as pipes freeze in Spiti.",
      "Carry ample cash; ATMs do not function reliably in winter."
    ]
  },
  {
    id: "pkg-6",
    name: "Valley of Flowers Trek",
    destination: "Uttarakhand",
    packageType: "Trekking & Camping",
    duration: "6 Days / 5 Nights",
    durationDetail: "Rishikesh to Rishikesh",
    price: 11499,
    originalPrice: 15499,
    shortDescription: "UNESCO World Heritage Site blossoming with hundreds of rare alpine wildflowers, backed by snow-clad peaks and Hemkund Sahib lake.",
    description: "Trek into one of nature's most vivid botanical paradises in the Nanda Devi Biosphere Reserve. Stroll across carpets of vivid wildflowers, endemic Himalayan blooms, and hike to the revered high-altitude Sikh pilgrimage of Hemkund Sahib at 4,329m.",
    status: "Active",
    featured: true,
    bestTime: "July to Mid-September",
    groupSize: "4 - 14",
    difficulty: "Moderate",
    altitude: "Ghangaria 3,050m | Hemkund Sahib 4,329m",
    trekDistance: "38 km round trip",
    tags: ["UNESCO", "Flowers", "Uttarakhand", "Trek", "Hemkund Sahib"],
    images: [
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=80"
    ],
    itinerary: [
      { day: "Day 1", title: "Drive Rishikesh to Govindghat", details: "Drive ~260 km along sacred Ganga & Alaknanda rivers." },
      { day: "Day 2", title: "Govindghat to Pulna & Ghangaria", details: "Drive to Pulna, trek ~9 km to base camp Ghangaria." },
      { day: "Day 3", title: "Ghangaria to Valley of Flowers & back", details: "Explore UNESCO floral valley (~8 km hike)." },
      { day: "Day 4", title: "Ghangaria to Hemkund Sahib & back", details: "Ascent to Hemkund Sahib Gurudwara and alpine lake (~12 km)." },
      { day: "Day 5", title: "Ghangaria to Pulna & Joshimath", details: "Trek down to Pulna, drive to Joshimath." },
      { day: "Day 6", title: "Joshimath to Rishikesh", details: "Scenic drive back to Rishikesh; trip concludes." }
    ],
    inclusions: [
      "5 nights accommodation (guesthouses/hotels in Govindghat & Ghangaria)",
      "All meals during the trek (Nutritious vegetarian meals)",
      "Forest entry permits & eco-charges",
      "Certified wilderness trek leaders & guide"
    ],
    exclusions: [
      "GST (5%)",
      "Pony / porter charges if hired",
      "Personal rain gear and trekking poles",
      "Travel insurance"
    ],
    importantNotes: [
      "Valley is accessible July to mid-September for peak flowering.",
      "Forest permit is mandatory (arranged by operator).",
      "Carry waterproof poncho, sturdy trekking shoes, and warm layers."
    ]
  },
  {
    id: "pkg-7",
    name: "Rajasthan Backpacking",
    destination: "Rajasthan",
    packageType: "Backpacking & Culture",
    duration: "6 Days / 5 Nights",
    durationDetail: "Udaipur–Jodhpur–Jaisalmer Circuit",
    price: 15499,
    originalPrice: 19999,
    shortDescription: "Lakes of Udaipur, blue alleyways and Mehrangarh Fort in Jodhpur, golden sands with camel safari in Thar Desert Jaisalmer.",
    description: "An evocative journey through the land of royals. Walk inside immense cliff-top fortresses, stroll through colorful bazaars, cruise Lake Pichola at sunset, and spend a night under desert stars with Rajasthani folk music in the dunes of Jaisalmer.",
    status: "Active",
    featured: false,
    bestTime: "October to March",
    groupSize: "4 - 15",
    difficulty: "Easy",
    altitude: "Plains",
    trekDistance: "N/A",
    tags: ["Rajasthan", "Desert Safari", "Forts", "Udaipur", "Jaisalmer", "Culture"],
    images: [
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=80"
    ],
    itinerary: [
      { day: "Day 1", title: "Udaipur Arrival", details: "City Palace, Jagdish Temple, Lake Pichola boat ride." },
      { day: "Day 2", title: "Udaipur to Jodhpur", details: "Via the magnificent Kumbhalgarh Fort with second longest wall." },
      { day: "Day 3", title: "Jodhpur Local Exploration", details: "Mehrangarh Fort, Jaswant Thada, blue city heritage walks." },
      { day: "Day 4", title: "Jodhpur to Jaisalmer", details: "Thar Desert safari, camel ride, campfire & Swiss luxury tent stay." },
      { day: "Day 5", title: "Jaisalmer City Exploration", details: "Golden Fort, Patwon Ki Haveli; depart for Udaipur." },
      { day: "Day 6", title: "Reach Udaipur", details: "Trip ends with unforgettable memories." }
    ],
    inclusions: [
      "Accommodation mix: 1N Udaipur, 2N Jodhpur, 1N Swiss Desert Camp Jaisalmer",
      "8 meals included (Breakfasts & Dinners + desert evening high tea)",
      "Camel safari and cultural folk music night in Thar dunes",
      "AC Tempo Traveler for the entire circuit"
    ],
    exclusions: [
      "Fort and monument entry tickets",
      "Optional Jeep dune bashing",
      "GST (5%)",
      "Airfare/train tickets to Udaipur"
    ],
    importantNotes: [
      "Desert nights get chilly between Nov-Feb; pack a light jacket.",
      "Best time is October to March; summers are extremely hot.",
      "Carry sunscreen, hats, and comfortable walking shoes."
    ]
  },
  {
    id: "pkg-8",
    name: "Kerala Backpacking",
    destination: "Kerala",
    packageType: "Backpacking & Nature",
    duration: "7 Days / 6 Nights",
    durationDetail: "Kochi to Trivandrum, one-way",
    price: 19499,
    originalPrice: 24999,
    shortDescription: "Munnar tea plantations, wildlife in Periyar, serene Alleppey houseboat cruise, and Bohemian cliff beaches in Varkala.",
    description: "Embark on God's Own Country adventure: aromatic tea slopes of Munnar, bamboo rafting in Thekkady, overnight traditional houseboat cruise through backwaters, and catching golden sunsets over Arabian Sea cliffs in Varkala.",
    status: "Active",
    featured: false,
    bestTime: "September to March",
    groupSize: "2 - 12",
    difficulty: "Easy",
    altitude: "Munnar 1,600m",
    trekDistance: "N/A",
    tags: ["Kerala", "Backwaters", "Houseboat", "Munnar", "Varkala Beach"],
    images: [
      "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80"
    ],
    itinerary: [
      { day: "Day 1", title: "Kochi Arrival & Munnar Drive", details: "Drive through spice gardens and Cheeyappara waterfalls." },
      { day: "Day 2", title: "Munnar Exploration", details: "Tea gardens, Eravikulam National Park (Nilgiri Tahr)." },
      { day: "Day 3", title: "Munnar to Thekkady", details: "Periyar National Park, spice market, bamboo rafting." },
      { day: "Day 4", title: "Thekkady to Alleppey", details: "Backwaters & authentic houseboat stay experience." },
      { day: "Day 5", title: "Alleppey to Varkala", details: "Cliffside beaches, sunset cafes, beach yoga." },
      { day: "Day 6", title: "Varkala to Munroe Island", details: "Canoe tour in village backwaters, return to Varkala." },
      { day: "Day 7", title: "Varkala to Trivandrum", details: "Transfer to airport/railway station; trip ends." }
    ],
    inclusions: [
      "6 nights accommodation (hotels + premium houseboat stay in Alleppey)",
      "Daily breakfast + all meals on the houseboat",
      "Private AC transport throughout the circuit",
      "Canoe ride in Munroe Island"
    ],
    exclusions: [
      "Flights to Kochi / from Trivandrum",
      "National Park safari fees & spice garden entry",
      "GST (5%)",
      "Ayurvedic massage & personal expenses"
    ],
    importantNotes: [
      "Circuit is one-way (in Kochi, out Trivandrum).",
      "Houseboat cruise is typically on sharing or private basis as requested.",
      "Carry light cotton clothing, sunscreen, and mosquito repellent."
    ]
  },
  {
    id: "pkg-9",
    name: "Meghalaya Backpacking",
    destination: "Meghalaya",
    packageType: "Backpacking & Adventure",
    duration: "6 Days / 5 Nights",
    durationDetail: "Guwahati to Guwahati",
    price: 17499,
    originalPrice: 22999,
    shortDescription: "Trek to Double-Decker Living Root Bridges, boat on crystal clear Umngot River in Dawki, and explore roaring Cherrapunji waterfalls.",
    description: "Venture deep into the Abode of Clouds. Descend ancient mossy stairways to bio-engineered Living Root Bridges, jump into turquoise natural pools, kayak on the mirror-like Dawki river on the Indo-Bangladesh border, and breathe the mist of Cherrapunji.",
    status: "Active",
    featured: true,
    bestTime: "October to April",
    groupSize: "4 - 12",
    difficulty: "Moderate",
    altitude: "Shillong 1,525m | Cherrapunji 1,430m",
    trekDistance: "3,500 steps trek to Root Bridges",
    tags: ["Meghalaya", "Root Bridges", "Dawki", "Cherrapunji", "Waterfalls", "Northeast"],
    images: [
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=80"
    ],
    itinerary: [
      { day: "Day 1", title: "Guwahati Arrival & Shillong Drive", details: "Umiam Lake viewpoint, Police Bazar evening chill." },
      { day: "Day 2", title: "Shillong to Cherrapunji", details: "Nohkalikai falls, Wei Sawdong 3-tier falls, Mawsmai cave." },
      { day: "Day 3", title: "Living Root Bridges Exploration", details: "Trek down to Nongriat Double-Decker living root bridge & Rainbow Falls." },
      { day: "Day 4", title: "Cherrapunji to Shnongpdeng (Dawki)", details: "Boating & cliff jumping on crystal-clear Umngot river; riverside camping." },
      { day: "Day 5", title: "Dawki Adventure & Shillong", details: "Kayaking, Krang Shuri blue waterfall, drive back to Shillong." },
      { day: "Day 6", title: "Shillong to Guwahati", details: "Kamakhya temple visit; drop at airport." }
    ],
    inclusions: [
      "5 nights accommodation on sharing basis (homestays, hotels, riverside tents)",
      "Daily breakfast and dinners",
      "Dedicated Tempo Traveler / SUV throughout",
      "Local guides for Root Bridge trek and river boating"
    ],
    exclusions: [
      "Airfare to/from Guwahati",
      "Water sports (ziplining, scuba, extra kayaking)",
      "Entry fees to waterfalls and caves",
      "GST (5%)"
    ],
    importantNotes: [
      "Double Decker Root Bridge requires descending and climbing over 3,500 stone steps.",
      "Carry good grip sports/trekking shoes and quick-dry apparel.",
      "Bring waterproof phone pouches and rain jackets."
    ]
  }
];

export const destinationOptions = [
  "Himachal Pradesh",
  "Jammu & Kashmir",
  "Ladakh",
  "Uttarakhand",
  "Rajasthan",
  "Kerala",
  "Tamil Nadu / Karnataka",
  "Meghalaya",
  "Goa",
  "North East India",
  "International"
];

export const packageTypeOptions = [
  "Trekking & Camping",
  "Road Trip & Overland",
  "Backpacking & Adventure",
  "Family & Honeymoon",
  "Weekend Getaway",
  "Adventure & Paragliding",
  "Heritage & Cultural Tour"
];

export const availableTags = [
  "Adventure",
  "Trek",
  "Camping",
  "Himachal",
  "Uttarakhand",
  "Ladakh",
  "Rajasthan",
  "Weekend",
  "Road Trip",
  "Honeymoon",
  "Family",
  "Snow",
  "Popular",
  "Budget Friendly"
];
