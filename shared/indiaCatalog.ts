export interface IndiaCityMeta {
  id:
    | 'Jaipur'
    | 'Delhi NCR'
    | 'Bengaluru'
    | 'Mumbai'
    | 'Pune'
    | 'Ahmedabad'
    | 'Hyderabad'
    | 'Chennai'
    | 'Kolkata'
    | 'Chandigarh'
    | 'Lucknow'
    | 'Kochi'
    | 'Goa'
    | 'Surat'
    | 'Indore'
    | 'Bhopal'
    | 'Nagpur'
    | 'Coimbatore'
    | 'Visakhapatnam'
    | 'Bhubaneswar'
    | 'Patna'
    | 'Guwahati'
    | 'Thiruvananthapuram'
    | 'Vadodara'
    | 'Mysuru'
    | 'Udaipur'
    | 'Jodhpur'
    | 'Varanasi'
    | 'Agra'
    | 'Amritsar'
    | 'Dehradun'
    | 'Shimla'
    | 'Srinagar'
    | 'Jammu'
    | 'Raipur'
    | 'Ranchi'
    | 'Gangtok'
    | 'Shillong'
    | 'Imphal'
    | 'Mangaluru'
    | 'Madurai'
    | 'Nashik'
    | 'Rajkot'
    | 'Vijayawada'
    | 'Kanpur'
    | 'Prayagraj'
    | 'Kota'
    | 'Siliguri'
    | 'Ludhiana'
    | 'Puducherry';
  label: string;
  state: string;
  count: number;
  lat: number;
  lng: number;
  zoom: number;
  transitHub: string;
  neighborhoods: { key: string; label: string; count: number }[];
}

export const ALL_INDIAN_CITIES: readonly IndiaCityMeta[] = [
  // Primary Live Flagship Hubs
  {
    id: 'Jaipur',
    label: 'Jaipur (Pink City)',
    state: 'Rajasthan',
    count: 24,
    lat: 26.9045,
    lng: 75.8068,
    zoom: 13,
    transitHub: 'Badi Chaupar / Civil Lines Metro Corridor',
    neighborhoods: [
      { key: 'c-scheme', label: 'C-Scheme & Ashok Nagar', count: 11 },
      { key: 'civil-lines', label: 'Civil Lines & MI Road', count: 7 },
      { key: 'malviya-nagar', label: 'Malviya Nagar & JLN Marg', count: 6 },
      { key: 'old-city', label: 'Walled Old City (Bazaars)', count: 4 },
    ],
  },
  {
    id: 'Delhi NCR',
    label: 'Delhi NCR (New Delhi · Gurugram · Noida)',
    state: 'Delhi / NCR',
    count: 38,
    lat: 28.5921,
    lng: 77.2248,
    zoom: 12,
    transitHub: 'Khan Market / India Habitat Metro Zone',
    neighborhoods: [
      { key: 'hauz-khas', label: 'Hauz Khas & Lodhi Colony', count: 14 },
      { key: 'connaught', label: 'Connaught Place & Mandi House', count: 11 },
      { key: 'khan-market', label: 'Khan Market & India Habitat', count: 8 },
      { key: 'gurugram', label: 'CyberHub & Galleria DLF', count: 5 },
    ],
  },
  {
    id: 'Bengaluru',
    label: 'Bengaluru',
    state: 'Karnataka',
    count: 42,
    lat: 12.9746,
    lng: 77.6112,
    zoom: 13,
    transitHub: 'Cubbon Park / Indiranagar Purple Line',
    neighborhoods: [
      { key: 'indiranagar', label: 'Indiranagar 100ft Rd', count: 16 },
      { key: 'koramangala', label: 'Koramangala 4th Block', count: 12 },
      { key: 'church-street', label: 'Church Street & Cubbon Park', count: 9 },
      { key: 'jayanagar', label: 'Jayanagar & Basavanagudi', count: 5 },
    ],
  },
  {
    id: 'Mumbai',
    label: 'Mumbai',
    state: 'Maharashtra',
    count: 35,
    lat: 19.0176,
    lng: 72.8384,
    zoom: 12,
    transitHub: 'Kala Ghoda Fort · Bandra · Juhu Promenade',
    neighborhoods: [
      { key: 'bandra', label: 'Bandra West & Pali Hill', count: 15 },
      { key: 'fort', label: 'Fort & Kala Ghoda', count: 11 },
      { key: 'bkc', label: 'BKC Cultural Plaza', count: 5 },
      { key: 'juhu', label: 'Juhu & Versova', count: 4 },
    ],
  },
  {
    id: 'Pune',
    label: 'Pune',
    state: 'Maharashtra',
    count: 19,
    lat: 18.5326,
    lng: 73.8768,
    zoom: 13,
    transitHub: 'Koregaon Park & Deccan Gymkhana Metro',
    neighborhoods: [
      { key: 'koregaon', label: 'Koregaon Park & Kalyani Nagar', count: 9 },
      { key: 'deccan', label: 'Deccan Gymkhana & FC Road', count: 6 },
      { key: 'baner', label: 'Baner High Street', count: 4 },
    ],
  },
  {
    id: 'Ahmedabad',
    label: 'Ahmedabad',
    state: 'Gujarat',
    count: 14,
    lat: 23.0338,
    lng: 72.5562,
    zoom: 13,
    transitHub: 'CEPT University & Sabarmati Riverfront',
    neighborhoods: [
      { key: 'navrangpura', label: 'Navrangpura & CEPT Campus', count: 7 },
      { key: 'sindhu-bhavan', label: 'Sindhu Bhavan Road', count: 4 },
      { key: 'old-pols', label: 'Heritage Pols & Sabarmati', count: 3 },
    ],
  },
  // All Major Pan-India Metro, Tier-2 & Cultural Cities Across States & UTs
  {
    id: 'Hyderabad',
    label: 'Hyderabad',
    state: 'Telangana',
    count: 16,
    lat: 17.4239,
    lng: 78.4738,
    zoom: 12,
    transitHub: 'Jubilee Hills / Banjara Hills / Tank Bund',
    neighborhoods: [
      { key: 'jubilee-hills', label: 'Jubilee Hills & Film Nagar', count: 6 },
      { key: 'banjara-hills', label: 'Banjara Hills Road No. 12', count: 5 },
      { key: 'gachibowli', label: 'Hitech City & Knowledge City', count: 5 },
    ],
  },
  {
    id: 'Chennai',
    label: 'Chennai',
    state: 'Tamil Nadu',
    count: 15,
    lat: 13.0827,
    lng: 80.2707,
    zoom: 12,
    transitHub: 'Mylapore · Adyar · Besant Nagar',
    neighborhoods: [
      { key: 'mylapore', label: 'Mylapore & Alwarpet', count: 6 },
      { key: 'besant-nagar', label: 'Besant Nagar Elliot Promenade', count: 5 },
      { key: 'anna-nagar', label: 'Anna Nagar Tower District', count: 4 },
    ],
  },
  {
    id: 'Kolkata',
    label: 'Kolkata',
    state: 'West Bengal',
    count: 18,
    lat: 22.5726,
    lng: 88.3639,
    zoom: 12,
    transitHub: 'Park Street · College Street · Salt Lake',
    neighborhoods: [
      { key: 'park-street', label: 'Park Street & Maidan', count: 7 },
      { key: 'south-kolkata', label: 'Ballygunge & Hindustan Park', count: 6 },
      { key: 'salt-lake', label: 'Salt Lake City Centre', count: 5 },
    ],
  },
  {
    id: 'Chandigarh',
    label: 'Chandigarh (Tricity)',
    state: 'Chandigarh / Punjab / Haryana',
    count: 11,
    lat: 30.7333,
    lng: 76.7794,
    zoom: 13,
    transitHub: 'Sector 17 Plaza & Sukhna Lake Promenade',
    neighborhoods: [
      { key: 'sector-17', label: 'Sector 17 Plaza & Rose Garden', count: 5 },
      { key: 'sector-35', label: 'Sector 35 & Elante', count: 4 },
      { key: 'sukhna', label: 'Sukhna Lakefront', count: 2 },
    ],
  },
  {
    id: 'Lucknow',
    label: 'Lucknow',
    state: 'Uttar Pradesh',
    count: 10,
    lat: 26.8467,
    lng: 80.9462,
    zoom: 13,
    transitHub: 'Hazratganj & Gomti Nagar Marine Drive',
    neighborhoods: [
      { key: 'hazratganj', label: 'Hazratganj & Imambara Quarter', count: 5 },
      { key: 'gomti-nagar', label: 'Gomti Nagar & Janeshwar Park', count: 5 },
    ],
  },
  {
    id: 'Kochi',
    label: 'Kochi',
    state: 'Kerala',
    count: 9,
    lat: 9.9312,
    lng: 76.2673,
    zoom: 13,
    transitHub: 'Fort Kochi Waterfront & MG Road Metro',
    neighborhoods: [
      { key: 'fort-kochi', label: 'Fort Kochi Art Cafes', count: 5 },
      { key: 'panampilly', label: 'Panampilly Nagar Boulevard', count: 4 },
    ],
  },
  {
    id: 'Goa',
    label: 'Goa (Panaji · Assagao · Margao)',
    state: 'Goa',
    count: 12,
    lat: 15.4909,
    lng: 73.8278,
    zoom: 12,
    transitHub: 'Fontainhas Latin Quarter & Assagao Cafes',
    neighborhoods: [
      { key: 'panaji', label: 'Panaji & Fontainhas Heritage', count: 6 },
      { key: 'assagao', label: 'Assagao & Anjuna Daylight Hubs', count: 6 },
    ],
  },
  {
    id: 'Surat',
    label: 'Surat',
    state: 'Gujarat',
    count: 8,
    lat: 21.1702,
    lng: 72.8311,
    zoom: 13,
    transitHub: 'Vesu & Dumas Road Cafe Strip',
    neighborhoods: [
      { key: 'vesu', label: 'Vesu & Piplod Galleries', count: 5 },
      { key: 'adajan', label: 'Adajan Riverfront', count: 3 },
    ],
  },
  {
    id: 'Indore',
    label: 'Indore',
    state: 'Madhya Pradesh',
    count: 9,
    lat: 22.7196,
    lng: 75.8577,
    zoom: 13,
    transitHub: 'Vijay Nagar & 56 Dukan Walkway',
    neighborhoods: [
      { key: 'vijay-nagar', label: 'Vijay Nagar & Chhappan', count: 5 },
      { key: 'palasia', label: 'New Palasia & Rajwada', count: 4 },
    ],
  },
  {
    id: 'Bhopal',
    label: 'Bhopal',
    state: 'Madhya Pradesh',
    count: 7,
    lat: 23.2599,
    lng: 77.4126,
    zoom: 13,
    transitHub: 'Arera Colony & Upper Lakefront',
    neighborhoods: [
      { key: 'arera-colony', label: 'Arera Colony & Bharat Bhavan', count: 4 },
      { key: 'mp-nagar', label: 'DB City & Boat Club Promenade', count: 3 },
    ],
  },
  {
    id: 'Nagpur',
    label: 'Nagpur',
    state: 'Maharashtra',
    count: 7,
    lat: 21.1458,
    lng: 79.0882,
    zoom: 13,
    transitHub: 'Civil Lines & Dharampeth',
    neighborhoods: [
      { key: 'dharampeth', label: 'Dharampeth & Futala Lakefront', count: 4 },
      { key: 'civil-lines-ngp', label: 'Civil Lines & Sadar', count: 3 },
    ],
  },
  {
    id: 'Coimbatore',
    label: 'Coimbatore',
    state: 'Tamil Nadu',
    count: 6,
    lat: 11.0168,
    lng: 76.9558,
    zoom: 13,
    transitHub: 'RS Puram & Race Course Road',
    neighborhoods: [
      { key: 'rs-puram', label: 'RS Puram & Brookefields', count: 4 },
      { key: 'race-course', label: 'Race Course Morning Promenade', count: 2 },
    ],
  },
  {
    id: 'Visakhapatnam',
    label: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    count: 6,
    lat: 17.6868,
    lng: 83.2185,
    zoom: 13,
    transitHub: 'RK Beach Road & MVP Colony',
    neighborhoods: [
      { key: 'beach-road', label: 'Beach Road & Kailasagiri', count: 4 },
      { key: 'siripuram', label: 'Siripuram Cultural Hub', count: 2 },
    ],
  },
  {
    id: 'Bhubaneswar',
    label: 'Bhubaneswar',
    state: 'Odisha',
    count: 6,
    lat: 20.2961,
    lng: 85.8245,
    zoom: 13,
    transitHub: 'Saheed Nagar & Ekamra Haat',
    neighborhoods: [
      { key: 'saheed-nagar', label: 'Saheed Nagar & Patia', count: 4 },
      { key: 'old-temple-town', label: 'Ekamra Heritage Corridor', count: 2 },
    ],
  },
  {
    id: 'Patna',
    label: 'Patna',
    state: 'Bihar',
    count: 6,
    lat: 25.5941,
    lng: 85.1376,
    zoom: 13,
    transitHub: 'Boring Road & Bihar Museum Corridor',
    neighborhoods: [
      { key: 'boring-road', label: 'Boring Road & P&M Mall', count: 4 },
      { key: 'gandhi-maidan', label: 'Gandhi Maidan & Bihar Museum', count: 2 },
    ],
  },
  {
    id: 'Guwahati',
    label: 'Guwahati',
    state: 'Assam',
    count: 6,
    lat: 26.1445,
    lng: 91.7362,
    zoom: 13,
    transitHub: 'GS Road · Uzan Bazar · Brahmaputra Bank',
    neighborhoods: [
      { key: 'uzan-bazar', label: 'Uzan Bazar & Dighalipukhuri', count: 3 },
      { key: 'gs-road', label: 'GS Road & City Center', count: 3 },
    ],
  },
  {
    id: 'Thiruvananthapuram',
    label: 'Thiruvananthapuram',
    state: 'Kerala',
    count: 5,
    lat: 8.5241,
    lng: 76.9366,
    zoom: 13,
    transitHub: 'Kowdiar · Museum · Technopark',
    neighborhoods: [
      { key: 'kowdiar', label: 'Kowdiar & Napier Museum Park', count: 3 },
      { key: 'technopark', label: 'Kazhakkoottam & Lulu Mall', count: 2 },
    ],
  },
  {
    id: 'Vadodara',
    label: 'Vadodara',
    state: 'Gujarat',
    count: 6,
    lat: 22.3072,
    lng: 73.1812,
    zoom: 13,
    transitHub: 'Alkapuri & Sayaji Bagh Heritage Mile',
    neighborhoods: [
      { key: 'alkapuri', label: 'Alkapuri & Fatehgunj', count: 4 },
      { key: 'sayaji-bagh', label: 'Sayaji Bagh & MS University', count: 2 },
    ],
  },
  {
    id: 'Mysuru',
    label: 'Mysuru',
    state: 'Karnataka',
    count: 5,
    lat: 12.2958,
    lng: 76.6394,
    zoom: 13,
    transitHub: 'Gokulam & Palace Cultural Precinct',
    neighborhoods: [
      { key: 'gokulam', label: 'Gokulam Artisan Cafes', count: 3 },
      { key: 'saraswathipuram', label: 'Saraswathipuram & Kukkarahalli', count: 2 },
    ],
  },
  {
    id: 'Udaipur',
    label: 'Udaipur',
    state: 'Rajasthan',
    count: 7,
    lat: 24.5854,
    lng: 73.7125,
    zoom: 13,
    transitHub: 'Fateh Sagar & Pichola Heritage Promenade',
    neighborhoods: [
      { key: 'fateh-sagar', label: 'Fateh Sagar & Sahelion Ki Bari', count: 4 },
      { key: 'old-udaipur', label: 'Gangaur Ghat & Jagdish Chowk', count: 3 },
    ],
  },
  {
    id: 'Jodhpur',
    label: 'Jodhpur',
    state: 'Rajasthan',
    count: 5,
    lat: 26.2389,
    lng: 73.0243,
    zoom: 13,
    transitHub: 'Sardarpura & Stepwell Heritage Square',
    neighborhoods: [
      { key: 'sardarpura', label: 'Sardarpura & Ratanada', count: 3 },
      { key: 'toorji-ka-jhalra', label: 'Clock Tower & Stepwell Quarter', count: 2 },
    ],
  },
  {
    id: 'Varanasi',
    label: 'Varanasi',
    state: 'Uttar Pradesh',
    count: 6,
    lat: 25.3176,
    lng: 82.9739,
    zoom: 13,
    transitHub: 'Assi Ghat · Sigra · BHU Lanka Walk',
    neighborhoods: [
      { key: 'assi-ghat', label: 'Assi Ghat & Lanka Book Cafes', count: 4 },
      { key: 'sigra', label: 'Sigra & Cantonment', count: 2 },
    ],
  },
  {
    id: 'Agra',
    label: 'Agra',
    state: 'Uttar Pradesh',
    count: 5,
    lat: 27.1767,
    lng: 78.0081,
    zoom: 13,
    transitHub: 'Taj East Gate & Fatehabad Road Cafes',
    neighborhoods: [
      { key: 'taj-east', label: 'Taj Nature Walk & Shilpgram', count: 3 },
      { key: 'sanjay-place', label: 'Sanjay Place & Civil Lines', count: 2 },
    ],
  },
  {
    id: 'Amritsar',
    label: 'Amritsar',
    state: 'Punjab',
    count: 5,
    lat: 31.634,
    lng: 74.8723,
    zoom: 13,
    transitHub: 'Ranjit Avenue & Heritage Street',
    neighborhoods: [
      { key: 'ranjit-avenue', label: 'Ranjit Avenue Cafes', count: 3 },
      { key: 'heritage-street', label: 'Town Hall Heritage Walk', count: 2 },
    ],
  },
  {
    id: 'Dehradun',
    label: 'Dehradun',
    state: 'Uttarakhand',
    count: 6,
    lat: 30.3165,
    lng: 78.0322,
    zoom: 13,
    transitHub: 'Rajpur Road & Jakhan Promenade',
    neighborhoods: [
      { key: 'rajpur-road', label: 'Rajpur Road & Pacific Mall', count: 4 },
      { key: 'vasant-vihar', label: 'FRI Campus & Vasant Vihar', count: 2 },
    ],
  },
  {
    id: 'Shimla',
    label: 'Shimla',
    state: 'Himachal Pradesh',
    count: 4,
    lat: 31.1048,
    lng: 77.1734,
    zoom: 14,
    transitHub: 'Mall Road · Scandal Point · The Ridge',
    neighborhoods: [
      { key: 'mall-road-sml', label: 'The Ridge & Gaiety Theatre', count: 4 },
    ],
  },
  {
    id: 'Srinagar',
    label: 'Srinagar',
    state: 'Jammu & Kashmir',
    count: 4,
    lat: 34.0837,
    lng: 74.7973,
    zoom: 13,
    transitHub: 'Boulevard Road & Residency Bookshops',
    neighborhoods: [
      { key: 'boulevard-sgr', label: 'Boulevard Lake Promenade', count: 4 },
    ],
  },
  {
    id: 'Jammu',
    label: 'Jammu',
    state: 'Jammu & Kashmir',
    count: 4,
    lat: 32.7266,
    lng: 74.857,
    zoom: 13,
    transitHub: 'Gandhi Nagar & Bahu Plaza',
    neighborhoods: [
      { key: 'gandhi-nagar-jmu', label: 'Gandhi Nagar & Bahu Fort', count: 4 },
    ],
  },
  {
    id: 'Raipur',
    label: 'Raipur',
    state: 'Chhattisgarh',
    count: 4,
    lat: 21.2514,
    lng: 81.6296,
    zoom: 13,
    transitHub: 'Marine Drive Telibandha & Civil Lines',
    neighborhoods: [
      { key: 'telibandha', label: 'Telibandha Lake Promenade', count: 4 },
    ],
  },
  {
    id: 'Ranchi',
    label: 'Ranchi',
    state: 'Jharkhand',
    count: 4,
    lat: 23.3441,
    lng: 85.3096,
    zoom: 13,
    transitHub: 'Lalpur · Kanke Dam · Main Road',
    neighborhoods: [
      { key: 'lalpur', label: 'Lalpur & Kanke Promenade', count: 4 },
    ],
  },
  {
    id: 'Gangtok',
    label: 'Gangtok',
    state: 'Sikkim',
    count: 4,
    lat: 27.3314,
    lng: 88.6138,
    zoom: 14,
    transitHub: 'MG Marg Pedestrian Plaza',
    neighborhoods: [
      { key: 'mg-marg-gtk', label: 'MG Marg Heritage Promenade', count: 4 },
    ],
  },
  {
    id: 'Shillong',
    label: 'Shillong',
    state: 'Meghalaya',
    count: 4,
    lat: 25.5788,
    lng: 91.8933,
    zoom: 13,
    transitHub: 'Laitumkhrah & Police Bazar Cafes',
    neighborhoods: [
      { key: 'laitumkhrah', label: 'Laitumkhrah Indie Music Cafes', count: 4 },
    ],
  },
  {
    id: 'Imphal',
    label: 'Imphal',
    state: 'Manipur',
    count: 3,
    lat: 24.817,
    lng: 93.9368,
    zoom: 13,
    transitHub: 'Kangla Gate & Thangal Bazar',
    neighborhoods: [
      { key: 'kangla-zone', label: 'Kangla Cultural Corridor', count: 3 },
    ],
  },
  {
    id: 'Mangaluru',
    label: 'Mangaluru',
    state: 'Karnataka',
    count: 4,
    lat: 12.9141,
    lng: 74.856,
    zoom: 13,
    transitHub: 'Hampankatta & Kadri Park',
    neighborhoods: [
      { key: 'kadri-mlr', label: 'Kadri & City Centre Mall', count: 4 },
    ],
  },
  {
    id: 'Madurai',
    label: 'Madurai',
    state: 'Tamil Nadu',
    count: 4,
    lat: 9.9252,
    lng: 78.1198,
    zoom: 13,
    transitHub: 'KK Nagar & Gandhi Memorial Precinct',
    neighborhoods: [
      { key: 'kk-nagar-mdu', label: 'KK Nagar & Eco Park', count: 4 },
    ],
  },
  {
    id: 'Nashik',
    label: 'Nashik',
    state: 'Maharashtra',
    count: 4,
    lat: 19.9975,
    lng: 73.7898,
    zoom: 13,
    transitHub: 'College Road & Gangapur Road',
    neighborhoods: [
      { key: 'college-road-nsk', label: 'College Road Cafes', count: 4 },
    ],
  },
  {
    id: 'Rajkot',
    label: 'Rajkot',
    state: 'Gujarat',
    count: 4,
    lat: 22.3039,
    lng: 70.8022,
    zoom: 13,
    transitHub: 'Race Course & Kalawad Road',
    neighborhoods: [
      { key: 'race-course-raj', label: 'Race Course Garden Ring', count: 4 },
    ],
  },
  {
    id: 'Vijayawada',
    label: 'Vijayawada',
    state: 'Andhra Pradesh',
    count: 4,
    lat: 16.5062,
    lng: 80.648,
    zoom: 13,
    transitHub: 'Benz Circle & MG Road',
    neighborhoods: [
      { key: 'benz-circle', label: 'Benz Circle & PVP Square', count: 4 },
    ],
  },
  {
    id: 'Kanpur',
    label: 'Kanpur',
    state: 'Uttar Pradesh',
    count: 4,
    lat: 26.4499,
    lng: 80.3319,
    zoom: 13,
    transitHub: 'Swaroop Nagar & Civil Lines',
    neighborhoods: [
      { key: 'swaroop-nagar', label: 'Swaroop Nagar & Z Square', count: 4 },
    ],
  },
  {
    id: 'Prayagraj',
    label: 'Prayagraj',
    state: 'Uttar Pradesh',
    count: 4,
    lat: 25.4358,
    lng: 81.8463,
    zoom: 13,
    transitHub: 'Civil Lines Mahatma Gandhi Marg',
    neighborhoods: [
      { key: 'civil-lines-prg', label: 'Civil Lines & Company Bagh', count: 4 },
    ],
  },
  {
    id: 'Kota',
    label: 'Kota',
    state: 'Rajasthan',
    count: 4,
    lat: 25.2138,
    lng: 75.8648,
    zoom: 13,
    transitHub: 'Chambal Riverfront & Talwandi',
    neighborhoods: [
      { key: 'chambal-front', label: 'Chambal Heritage Riverfront', count: 4 },
    ],
  },
  {
    id: 'Siliguri',
    label: 'Siliguri',
    state: 'West Bengal',
    count: 4,
    lat: 26.7271,
    lng: 88.3953,
    zoom: 13,
    transitHub: 'Sevoke Road & City Centre',
    neighborhoods: [
      { key: 'sevoke-road', label: 'Sevoke Road & Cosmos Strip', count: 4 },
    ],
  },
  {
    id: 'Ludhiana',
    label: 'Ludhiana',
    state: 'Punjab',
    count: 4,
    lat: 30.901,
    lng: 75.8573,
    zoom: 13,
    transitHub: 'Sarabha Nagar & Model Town',
    neighborhoods: [
      { key: 'sarabha-nagar', label: 'Sarabha Nagar Kipps Market', count: 4 },
    ],
  },
  {
    id: 'Puducherry',
    label: 'Puducherry',
    state: 'Puducherry UT',
    count: 5,
    lat: 11.9416,
    lng: 79.8083,
    zoom: 14,
    transitHub: 'White Town Boulevard & Rock Beach',
    neighborhoods: [
      { key: 'white-town', label: 'White Town Heritage Cafes', count: 5 },
    ],
  },
] as const;

export type IndiaCityHubId = (typeof ALL_INDIAN_CITIES)[number]['id'];

export interface IndianLanguageOption {
  value: string;
  label: string;
  nativeName: string;
  group: 'Pan-India & Constitutional (8th Schedule)' | 'Regional & Dialect';
  aliases?: string[];
}

export const ALL_INDIAN_LANGUAGES: readonly IndianLanguageOption[] = [
  // Pan-India + All 22 Eighth Schedule Constitutional Languages of India
  { value: 'Hindi', label: 'Hindi', nativeName: 'हिन्दी', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'English', label: 'English', nativeName: 'Indian English', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Bengali', label: 'Bengali', nativeName: 'বাংলা', group: 'Pan-India & Constitutional (8th Schedule)', aliases: ['Bangla'] },
  { value: 'Marathi', label: 'Marathi', nativeName: 'मराठी', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Telugu', label: 'Telugu', nativeName: 'తెలుగు', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Tamil', label: 'Tamil', nativeName: 'தமிழ்', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Gujarati', label: 'Gujarati', nativeName: 'ગુજરાતી', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Urdu', label: 'Urdu', nativeName: 'اردو', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Kannada', label: 'Kannada', nativeName: 'ಕನ್ನಡ', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Odia', label: 'Odia', nativeName: 'ଓଡ଼ିଆ', group: 'Pan-India & Constitutional (8th Schedule)', aliases: ['Oriya'] },
  { value: 'Malayalam', label: 'Malayalam', nativeName: 'മലയാളം', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Punjabi', label: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Assamese', label: 'Assamese', nativeName: 'অসমীয়া', group: 'Pan-India & Constitutional (8th Schedule)', aliases: ['Asamiya'] },
  { value: 'Maithili', label: 'Maithili', nativeName: 'मैथिली', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Santali', label: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Kashmiri', label: 'Kashmiri', nativeName: 'कॉशुर / کٲشُر', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Nepali', label: 'Nepali', nativeName: 'नेपाली', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Sindhi', label: 'Sindhi', nativeName: 'सिन्धी / سنڌي', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Konkani', label: 'Konkani', nativeName: 'कोंकणी', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Dogri', label: 'Dogri', nativeName: 'डोगरी', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Manipuri', label: 'Manipuri (Meitei)', nativeName: 'ꯃꯩꯇꯩꯂꯣꯟ', group: 'Pan-India & Constitutional (8th Schedule)', aliases: ['Meitei', 'Manipuri'] },
  { value: 'Bodo', label: 'Bodo', nativeName: 'बड़ो', group: 'Pan-India & Constitutional (8th Schedule)' },
  { value: 'Sanskrit', label: 'Sanskrit', nativeName: 'संस्कृतम्', group: 'Pan-India & Constitutional (8th Schedule)' },
  // Widely Spoken Regional Indian Languages & Heritage Visitor Languages
  { value: 'Rajasthani', label: 'Rajasthani', nativeName: 'राजस्थानी', group: 'Regional & Dialect' },
  { value: 'Marwari', label: 'Marwari', nativeName: 'मारवाड़ी', group: 'Regional & Dialect' },
  { value: 'Haryanvi', label: 'Haryanvi', nativeName: 'हरियाणवी', group: 'Regional & Dialect' },
  { value: 'Bhojpuri', label: 'Bhojpuri', nativeName: 'भोजपुरी', group: 'Regional & Dialect' },
  { value: 'Awadhi', label: 'Awadhi', nativeName: 'अवधी', group: 'Regional & Dialect' },
  { value: 'Magahi', label: 'Magahi', nativeName: 'मगही', group: 'Regional & Dialect' },
  { value: 'Chhattisgarhi', label: 'Chhattisgarhi', nativeName: 'छत्तीसगढ़ी', group: 'Regional & Dialect' },
  { value: 'Garhwali', label: 'Garhwali', nativeName: 'गढ़वळि', group: 'Regional & Dialect' },
  { value: 'Kumaoni', label: 'Kumaoni', nativeName: 'कुमाऊँनी', group: 'Regional & Dialect' },
  { value: 'Tulu', label: 'Tulu', nativeName: 'ತುಳು', group: 'Regional & Dialect' },
  { value: 'Kodava', label: 'Kodava', nativeName: 'ಕೊಡವ ತಕ್ಕ್', group: 'Regional & Dialect' },
  { value: 'Khasi', label: 'Khasi', nativeName: 'Ka Ktien Khasi', group: 'Regional & Dialect' },
  { value: 'Mizo', label: 'Mizo', nativeName: 'Mizo ṭawng', group: 'Regional & Dialect' },
  { value: 'Nagamese', label: 'Nagamese', nativeName: 'Nagaland Lingua', group: 'Regional & Dialect' },
  { value: 'Kokborok', label: 'Kokborok', nativeName: 'Tripura', group: 'Regional & Dialect' },
  { value: 'Ladakhi', label: 'Ladakhi', nativeName: 'ལ་དྭགས་སྐད།', group: 'Regional & Dialect' },
  { value: 'French', label: 'French', nativeName: 'Heritage Visitor Support', group: 'Regional & Dialect' },
] as const;

export function matchesLanguagePreference(companionLanguages: string[], preference: string): boolean {
  const pref = preference.trim().toLowerCase();
  if (!pref || pref === 'all') return true;
  const meta = ALL_INDIAN_LANGUAGES.find(
    (l) =>
      l.value.toLowerCase() === pref ||
      l.label.toLowerCase() === pref ||
      Boolean(l.aliases?.some((a) => a.toLowerCase() === pref))
  );
  const targetTokens = new Set<string>([pref]);
  if (meta) {
    targetTokens.add(meta.value.toLowerCase());
    targetTokens.add(meta.label.toLowerCase());
    meta.aliases?.forEach((a) => targetTokens.add(a.toLowerCase()));
  }
  return companionLanguages.some((lang) => {
    const clean = lang.trim().toLowerCase();
    if (targetTokens.has(clean)) return true;
    for (const tok of targetTokens) {
      if (clean.includes(tok) || tok.includes(clean)) return true;
    }
    return false;
  });
}
