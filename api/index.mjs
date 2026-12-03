// server/vercelEntry.ts
import crypto8 from "node:crypto";

// server/envBoot.ts
import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
var envLocalPath = path.resolve(process.cwd(), ".env.local");
var envPath = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
}
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

// server/app.ts
import crypto7 from "node:crypto";
import express from "express";

// shared/schemas.ts
import { z } from "zod";

// shared/indiaCatalog.ts
var ALL_INDIAN_CITIES = [
  // Primary Live Flagship Hubs
  {
    id: "Jaipur",
    label: "Jaipur (Pink City)",
    state: "Rajasthan",
    count: 24,
    lat: 26.9045,
    lng: 75.8068,
    zoom: 13,
    transitHub: "Badi Chaupar / Civil Lines Metro Corridor",
    neighborhoods: [
      { key: "c-scheme", label: "C-Scheme & Ashok Nagar", count: 11 },
      { key: "civil-lines", label: "Civil Lines & MI Road", count: 7 },
      { key: "malviya-nagar", label: "Malviya Nagar & JLN Marg", count: 6 },
      { key: "old-city", label: "Walled Old City (Bazaars)", count: 4 }
    ]
  },
  {
    id: "Delhi NCR",
    label: "Delhi NCR (New Delhi \xB7 Gurugram \xB7 Noida)",
    state: "Delhi / NCR",
    count: 38,
    lat: 28.5921,
    lng: 77.2248,
    zoom: 12,
    transitHub: "Khan Market / India Habitat Metro Zone",
    neighborhoods: [
      { key: "hauz-khas", label: "Hauz Khas & Lodhi Colony", count: 14 },
      { key: "connaught", label: "Connaught Place & Mandi House", count: 11 },
      { key: "khan-market", label: "Khan Market & India Habitat", count: 8 },
      { key: "gurugram", label: "CyberHub & Galleria DLF", count: 5 }
    ]
  },
  {
    id: "Bengaluru",
    label: "Bengaluru",
    state: "Karnataka",
    count: 42,
    lat: 12.9746,
    lng: 77.6112,
    zoom: 13,
    transitHub: "Cubbon Park / Indiranagar Purple Line",
    neighborhoods: [
      { key: "indiranagar", label: "Indiranagar 100ft Rd", count: 16 },
      { key: "koramangala", label: "Koramangala 4th Block", count: 12 },
      { key: "church-street", label: "Church Street & Cubbon Park", count: 9 },
      { key: "jayanagar", label: "Jayanagar & Basavanagudi", count: 5 }
    ]
  },
  {
    id: "Mumbai",
    label: "Mumbai",
    state: "Maharashtra",
    count: 35,
    lat: 19.0176,
    lng: 72.8384,
    zoom: 12,
    transitHub: "Kala Ghoda Fort \xB7 Bandra \xB7 Juhu Promenade",
    neighborhoods: [
      { key: "bandra", label: "Bandra West & Pali Hill", count: 15 },
      { key: "fort", label: "Fort & Kala Ghoda", count: 11 },
      { key: "bkc", label: "BKC Cultural Plaza", count: 5 },
      { key: "juhu", label: "Juhu & Versova", count: 4 }
    ]
  },
  {
    id: "Pune",
    label: "Pune",
    state: "Maharashtra",
    count: 19,
    lat: 18.5326,
    lng: 73.8768,
    zoom: 13,
    transitHub: "Koregaon Park & Deccan Gymkhana Metro",
    neighborhoods: [
      { key: "koregaon", label: "Koregaon Park & Kalyani Nagar", count: 9 },
      { key: "deccan", label: "Deccan Gymkhana & FC Road", count: 6 },
      { key: "baner", label: "Baner High Street", count: 4 }
    ]
  },
  {
    id: "Ahmedabad",
    label: "Ahmedabad",
    state: "Gujarat",
    count: 14,
    lat: 23.0338,
    lng: 72.5562,
    zoom: 13,
    transitHub: "CEPT University & Sabarmati Riverfront",
    neighborhoods: [
      { key: "navrangpura", label: "Navrangpura & CEPT Campus", count: 7 },
      { key: "sindhu-bhavan", label: "Sindhu Bhavan Road", count: 4 },
      { key: "old-pols", label: "Heritage Pols & Sabarmati", count: 3 }
    ]
  },
  // All Major Pan-India Metro, Tier-2 & Cultural Cities Across States & UTs
  {
    id: "Hyderabad",
    label: "Hyderabad",
    state: "Telangana",
    count: 16,
    lat: 17.4239,
    lng: 78.4738,
    zoom: 12,
    transitHub: "Jubilee Hills / Banjara Hills / Tank Bund",
    neighborhoods: [
      { key: "jubilee-hills", label: "Jubilee Hills & Film Nagar", count: 6 },
      { key: "banjara-hills", label: "Banjara Hills Road No. 12", count: 5 },
      { key: "gachibowli", label: "Hitech City & Knowledge City", count: 5 }
    ]
  },
  {
    id: "Chennai",
    label: "Chennai",
    state: "Tamil Nadu",
    count: 15,
    lat: 13.0827,
    lng: 80.2707,
    zoom: 12,
    transitHub: "Mylapore \xB7 Adyar \xB7 Besant Nagar",
    neighborhoods: [
      { key: "mylapore", label: "Mylapore & Alwarpet", count: 6 },
      { key: "besant-nagar", label: "Besant Nagar Elliot Promenade", count: 5 },
      { key: "anna-nagar", label: "Anna Nagar Tower District", count: 4 }
    ]
  },
  {
    id: "Kolkata",
    label: "Kolkata",
    state: "West Bengal",
    count: 18,
    lat: 22.5726,
    lng: 88.3639,
    zoom: 12,
    transitHub: "Park Street \xB7 College Street \xB7 Salt Lake",
    neighborhoods: [
      { key: "park-street", label: "Park Street & Maidan", count: 7 },
      { key: "south-kolkata", label: "Ballygunge & Hindustan Park", count: 6 },
      { key: "salt-lake", label: "Salt Lake City Centre", count: 5 }
    ]
  },
  {
    id: "Chandigarh",
    label: "Chandigarh (Tricity)",
    state: "Chandigarh / Punjab / Haryana",
    count: 11,
    lat: 30.7333,
    lng: 76.7794,
    zoom: 13,
    transitHub: "Sector 17 Plaza & Sukhna Lake Promenade",
    neighborhoods: [
      { key: "sector-17", label: "Sector 17 Plaza & Rose Garden", count: 5 },
      { key: "sector-35", label: "Sector 35 & Elante", count: 4 },
      { key: "sukhna", label: "Sukhna Lakefront", count: 2 }
    ]
  },
  {
    id: "Lucknow",
    label: "Lucknow",
    state: "Uttar Pradesh",
    count: 10,
    lat: 26.8467,
    lng: 80.9462,
    zoom: 13,
    transitHub: "Hazratganj & Gomti Nagar Marine Drive",
    neighborhoods: [
      { key: "hazratganj", label: "Hazratganj & Imambara Quarter", count: 5 },
      { key: "gomti-nagar", label: "Gomti Nagar & Janeshwar Park", count: 5 }
    ]
  },
  {
    id: "Kochi",
    label: "Kochi",
    state: "Kerala",
    count: 9,
    lat: 9.9312,
    lng: 76.2673,
    zoom: 13,
    transitHub: "Fort Kochi Waterfront & MG Road Metro",
    neighborhoods: [
      { key: "fort-kochi", label: "Fort Kochi Art Cafes", count: 5 },
      { key: "panampilly", label: "Panampilly Nagar Boulevard", count: 4 }
    ]
  },
  {
    id: "Goa",
    label: "Goa (Panaji \xB7 Assagao \xB7 Margao)",
    state: "Goa",
    count: 12,
    lat: 15.4909,
    lng: 73.8278,
    zoom: 12,
    transitHub: "Fontainhas Latin Quarter & Assagao Cafes",
    neighborhoods: [
      { key: "panaji", label: "Panaji & Fontainhas Heritage", count: 6 },
      { key: "assagao", label: "Assagao & Anjuna Daylight Hubs", count: 6 }
    ]
  },
  {
    id: "Surat",
    label: "Surat",
    state: "Gujarat",
    count: 8,
    lat: 21.1702,
    lng: 72.8311,
    zoom: 13,
    transitHub: "Vesu & Dumas Road Cafe Strip",
    neighborhoods: [
      { key: "vesu", label: "Vesu & Piplod Galleries", count: 5 },
      { key: "adajan", label: "Adajan Riverfront", count: 3 }
    ]
  },
  {
    id: "Indore",
    label: "Indore",
    state: "Madhya Pradesh",
    count: 9,
    lat: 22.7196,
    lng: 75.8577,
    zoom: 13,
    transitHub: "Vijay Nagar & 56 Dukan Walkway",
    neighborhoods: [
      { key: "vijay-nagar", label: "Vijay Nagar & Chhappan", count: 5 },
      { key: "palasia", label: "New Palasia & Rajwada", count: 4 }
    ]
  },
  {
    id: "Bhopal",
    label: "Bhopal",
    state: "Madhya Pradesh",
    count: 7,
    lat: 23.2599,
    lng: 77.4126,
    zoom: 13,
    transitHub: "Arera Colony & Upper Lakefront",
    neighborhoods: [
      { key: "arera-colony", label: "Arera Colony & Bharat Bhavan", count: 4 },
      { key: "mp-nagar", label: "DB City & Boat Club Promenade", count: 3 }
    ]
  },
  {
    id: "Nagpur",
    label: "Nagpur",
    state: "Maharashtra",
    count: 7,
    lat: 21.1458,
    lng: 79.0882,
    zoom: 13,
    transitHub: "Civil Lines & Dharampeth",
    neighborhoods: [
      { key: "dharampeth", label: "Dharampeth & Futala Lakefront", count: 4 },
      { key: "civil-lines-ngp", label: "Civil Lines & Sadar", count: 3 }
    ]
  },
  {
    id: "Coimbatore",
    label: "Coimbatore",
    state: "Tamil Nadu",
    count: 6,
    lat: 11.0168,
    lng: 76.9558,
    zoom: 13,
    transitHub: "RS Puram & Race Course Road",
    neighborhoods: [
      { key: "rs-puram", label: "RS Puram & Brookefields", count: 4 },
      { key: "race-course", label: "Race Course Morning Promenade", count: 2 }
    ]
  },
  {
    id: "Visakhapatnam",
    label: "Visakhapatnam",
    state: "Andhra Pradesh",
    count: 6,
    lat: 17.6868,
    lng: 83.2185,
    zoom: 13,
    transitHub: "RK Beach Road & MVP Colony",
    neighborhoods: [
      { key: "beach-road", label: "Beach Road & Kailasagiri", count: 4 },
      { key: "siripuram", label: "Siripuram Cultural Hub", count: 2 }
    ]
  },
  {
    id: "Bhubaneswar",
    label: "Bhubaneswar",
    state: "Odisha",
    count: 6,
    lat: 20.2961,
    lng: 85.8245,
    zoom: 13,
    transitHub: "Saheed Nagar & Ekamra Haat",
    neighborhoods: [
      { key: "saheed-nagar", label: "Saheed Nagar & Patia", count: 4 },
      { key: "old-temple-town", label: "Ekamra Heritage Corridor", count: 2 }
    ]
  },
  {
    id: "Patna",
    label: "Patna",
    state: "Bihar",
    count: 6,
    lat: 25.5941,
    lng: 85.1376,
    zoom: 13,
    transitHub: "Boring Road & Bihar Museum Corridor",
    neighborhoods: [
      { key: "boring-road", label: "Boring Road & P&M Mall", count: 4 },
      { key: "gandhi-maidan", label: "Gandhi Maidan & Bihar Museum", count: 2 }
    ]
  },
  {
    id: "Guwahati",
    label: "Guwahati",
    state: "Assam",
    count: 6,
    lat: 26.1445,
    lng: 91.7362,
    zoom: 13,
    transitHub: "GS Road \xB7 Uzan Bazar \xB7 Brahmaputra Bank",
    neighborhoods: [
      { key: "uzan-bazar", label: "Uzan Bazar & Dighalipukhuri", count: 3 },
      { key: "gs-road", label: "GS Road & City Center", count: 3 }
    ]
  },
  {
    id: "Thiruvananthapuram",
    label: "Thiruvananthapuram",
    state: "Kerala",
    count: 5,
    lat: 8.5241,
    lng: 76.9366,
    zoom: 13,
    transitHub: "Kowdiar \xB7 Museum \xB7 Technopark",
    neighborhoods: [
      { key: "kowdiar", label: "Kowdiar & Napier Museum Park", count: 3 },
      { key: "technopark", label: "Kazhakkoottam & Lulu Mall", count: 2 }
    ]
  },
  {
    id: "Vadodara",
    label: "Vadodara",
    state: "Gujarat",
    count: 6,
    lat: 22.3072,
    lng: 73.1812,
    zoom: 13,
    transitHub: "Alkapuri & Sayaji Bagh Heritage Mile",
    neighborhoods: [
      { key: "alkapuri", label: "Alkapuri & Fatehgunj", count: 4 },
      { key: "sayaji-bagh", label: "Sayaji Bagh & MS University", count: 2 }
    ]
  },
  {
    id: "Mysuru",
    label: "Mysuru",
    state: "Karnataka",
    count: 5,
    lat: 12.2958,
    lng: 76.6394,
    zoom: 13,
    transitHub: "Gokulam & Palace Cultural Precinct",
    neighborhoods: [
      { key: "gokulam", label: "Gokulam Artisan Cafes", count: 3 },
      { key: "saraswathipuram", label: "Saraswathipuram & Kukkarahalli", count: 2 }
    ]
  },
  {
    id: "Udaipur",
    label: "Udaipur",
    state: "Rajasthan",
    count: 7,
    lat: 24.5854,
    lng: 73.7125,
    zoom: 13,
    transitHub: "Fateh Sagar & Pichola Heritage Promenade",
    neighborhoods: [
      { key: "fateh-sagar", label: "Fateh Sagar & Sahelion Ki Bari", count: 4 },
      { key: "old-udaipur", label: "Gangaur Ghat & Jagdish Chowk", count: 3 }
    ]
  },
  {
    id: "Jodhpur",
    label: "Jodhpur",
    state: "Rajasthan",
    count: 5,
    lat: 26.2389,
    lng: 73.0243,
    zoom: 13,
    transitHub: "Sardarpura & Stepwell Heritage Square",
    neighborhoods: [
      { key: "sardarpura", label: "Sardarpura & Ratanada", count: 3 },
      { key: "toorji-ka-jhalra", label: "Clock Tower & Stepwell Quarter", count: 2 }
    ]
  },
  {
    id: "Varanasi",
    label: "Varanasi",
    state: "Uttar Pradesh",
    count: 6,
    lat: 25.3176,
    lng: 82.9739,
    zoom: 13,
    transitHub: "Assi Ghat \xB7 Sigra \xB7 BHU Lanka Walk",
    neighborhoods: [
      { key: "assi-ghat", label: "Assi Ghat & Lanka Book Cafes", count: 4 },
      { key: "sigra", label: "Sigra & Cantonment", count: 2 }
    ]
  },
  {
    id: "Agra",
    label: "Agra",
    state: "Uttar Pradesh",
    count: 5,
    lat: 27.1767,
    lng: 78.0081,
    zoom: 13,
    transitHub: "Taj East Gate & Fatehabad Road Cafes",
    neighborhoods: [
      { key: "taj-east", label: "Taj Nature Walk & Shilpgram", count: 3 },
      { key: "sanjay-place", label: "Sanjay Place & Civil Lines", count: 2 }
    ]
  },
  {
    id: "Amritsar",
    label: "Amritsar",
    state: "Punjab",
    count: 5,
    lat: 31.634,
    lng: 74.8723,
    zoom: 13,
    transitHub: "Ranjit Avenue & Heritage Street",
    neighborhoods: [
      { key: "ranjit-avenue", label: "Ranjit Avenue Cafes", count: 3 },
      { key: "heritage-street", label: "Town Hall Heritage Walk", count: 2 }
    ]
  },
  {
    id: "Dehradun",
    label: "Dehradun",
    state: "Uttarakhand",
    count: 6,
    lat: 30.3165,
    lng: 78.0322,
    zoom: 13,
    transitHub: "Rajpur Road & Jakhan Promenade",
    neighborhoods: [
      { key: "rajpur-road", label: "Rajpur Road & Pacific Mall", count: 4 },
      { key: "vasant-vihar", label: "FRI Campus & Vasant Vihar", count: 2 }
    ]
  },
  {
    id: "Shimla",
    label: "Shimla",
    state: "Himachal Pradesh",
    count: 4,
    lat: 31.1048,
    lng: 77.1734,
    zoom: 14,
    transitHub: "Mall Road \xB7 Scandal Point \xB7 The Ridge",
    neighborhoods: [
      { key: "mall-road-sml", label: "The Ridge & Gaiety Theatre", count: 4 }
    ]
  },
  {
    id: "Srinagar",
    label: "Srinagar",
    state: "Jammu & Kashmir",
    count: 4,
    lat: 34.0837,
    lng: 74.7973,
    zoom: 13,
    transitHub: "Boulevard Road & Residency Bookshops",
    neighborhoods: [
      { key: "boulevard-sgr", label: "Boulevard Lake Promenade", count: 4 }
    ]
  },
  {
    id: "Jammu",
    label: "Jammu",
    state: "Jammu & Kashmir",
    count: 4,
    lat: 32.7266,
    lng: 74.857,
    zoom: 13,
    transitHub: "Gandhi Nagar & Bahu Plaza",
    neighborhoods: [
      { key: "gandhi-nagar-jmu", label: "Gandhi Nagar & Bahu Fort", count: 4 }
    ]
  },
  {
    id: "Raipur",
    label: "Raipur",
    state: "Chhattisgarh",
    count: 4,
    lat: 21.2514,
    lng: 81.6296,
    zoom: 13,
    transitHub: "Marine Drive Telibandha & Civil Lines",
    neighborhoods: [
      { key: "telibandha", label: "Telibandha Lake Promenade", count: 4 }
    ]
  },
  {
    id: "Ranchi",
    label: "Ranchi",
    state: "Jharkhand",
    count: 4,
    lat: 23.3441,
    lng: 85.3096,
    zoom: 13,
    transitHub: "Lalpur \xB7 Kanke Dam \xB7 Main Road",
    neighborhoods: [
      { key: "lalpur", label: "Lalpur & Kanke Promenade", count: 4 }
    ]
  },
  {
    id: "Gangtok",
    label: "Gangtok",
    state: "Sikkim",
    count: 4,
    lat: 27.3314,
    lng: 88.6138,
    zoom: 14,
    transitHub: "MG Marg Pedestrian Plaza",
    neighborhoods: [
      { key: "mg-marg-gtk", label: "MG Marg Heritage Promenade", count: 4 }
    ]
  },
  {
    id: "Shillong",
    label: "Shillong",
    state: "Meghalaya",
    count: 4,
    lat: 25.5788,
    lng: 91.8933,
    zoom: 13,
    transitHub: "Laitumkhrah & Police Bazar Cafes",
    neighborhoods: [
      { key: "laitumkhrah", label: "Laitumkhrah Indie Music Cafes", count: 4 }
    ]
  },
  {
    id: "Imphal",
    label: "Imphal",
    state: "Manipur",
    count: 3,
    lat: 24.817,
    lng: 93.9368,
    zoom: 13,
    transitHub: "Kangla Gate & Thangal Bazar",
    neighborhoods: [
      { key: "kangla-zone", label: "Kangla Cultural Corridor", count: 3 }
    ]
  },
  {
    id: "Mangaluru",
    label: "Mangaluru",
    state: "Karnataka",
    count: 4,
    lat: 12.9141,
    lng: 74.856,
    zoom: 13,
    transitHub: "Hampankatta & Kadri Park",
    neighborhoods: [
      { key: "kadri-mlr", label: "Kadri & City Centre Mall", count: 4 }
    ]
  },
  {
    id: "Madurai",
    label: "Madurai",
    state: "Tamil Nadu",
    count: 4,
    lat: 9.9252,
    lng: 78.1198,
    zoom: 13,
    transitHub: "KK Nagar & Gandhi Memorial Precinct",
    neighborhoods: [
      { key: "kk-nagar-mdu", label: "KK Nagar & Eco Park", count: 4 }
    ]
  },
  {
    id: "Nashik",
    label: "Nashik",
    state: "Maharashtra",
    count: 4,
    lat: 19.9975,
    lng: 73.7898,
    zoom: 13,
    transitHub: "College Road & Gangapur Road",
    neighborhoods: [
      { key: "college-road-nsk", label: "College Road Cafes", count: 4 }
    ]
  },
  {
    id: "Rajkot",
    label: "Rajkot",
    state: "Gujarat",
    count: 4,
    lat: 22.3039,
    lng: 70.8022,
    zoom: 13,
    transitHub: "Race Course & Kalawad Road",
    neighborhoods: [
      { key: "race-course-raj", label: "Race Course Garden Ring", count: 4 }
    ]
  },
  {
    id: "Vijayawada",
    label: "Vijayawada",
    state: "Andhra Pradesh",
    count: 4,
    lat: 16.5062,
    lng: 80.648,
    zoom: 13,
    transitHub: "Benz Circle & MG Road",
    neighborhoods: [
      { key: "benz-circle", label: "Benz Circle & PVP Square", count: 4 }
    ]
  },
  {
    id: "Kanpur",
    label: "Kanpur",
    state: "Uttar Pradesh",
    count: 4,
    lat: 26.4499,
    lng: 80.3319,
    zoom: 13,
    transitHub: "Swaroop Nagar & Civil Lines",
    neighborhoods: [
      { key: "swaroop-nagar", label: "Swaroop Nagar & Z Square", count: 4 }
    ]
  },
  {
    id: "Prayagraj",
    label: "Prayagraj",
    state: "Uttar Pradesh",
    count: 4,
    lat: 25.4358,
    lng: 81.8463,
    zoom: 13,
    transitHub: "Civil Lines Mahatma Gandhi Marg",
    neighborhoods: [
      { key: "civil-lines-prg", label: "Civil Lines & Company Bagh", count: 4 }
    ]
  },
  {
    id: "Kota",
    label: "Kota",
    state: "Rajasthan",
    count: 4,
    lat: 25.2138,
    lng: 75.8648,
    zoom: 13,
    transitHub: "Chambal Riverfront & Talwandi",
    neighborhoods: [
      { key: "chambal-front", label: "Chambal Heritage Riverfront", count: 4 }
    ]
  },
  {
    id: "Siliguri",
    label: "Siliguri",
    state: "West Bengal",
    count: 4,
    lat: 26.7271,
    lng: 88.3953,
    zoom: 13,
    transitHub: "Sevoke Road & City Centre",
    neighborhoods: [
      { key: "sevoke-road", label: "Sevoke Road & Cosmos Strip", count: 4 }
    ]
  },
  {
    id: "Ludhiana",
    label: "Ludhiana",
    state: "Punjab",
    count: 4,
    lat: 30.901,
    lng: 75.8573,
    zoom: 13,
    transitHub: "Sarabha Nagar & Model Town",
    neighborhoods: [
      { key: "sarabha-nagar", label: "Sarabha Nagar Kipps Market", count: 4 }
    ]
  },
  {
    id: "Puducherry",
    label: "Puducherry",
    state: "Puducherry UT",
    count: 5,
    lat: 11.9416,
    lng: 79.8083,
    zoom: 14,
    transitHub: "White Town Boulevard & Rock Beach",
    neighborhoods: [
      { key: "white-town", label: "White Town Heritage Cafes", count: 5 }
    ]
  }
];

// shared/schemas.ts
var CITY_HUB_TUPLE = ALL_INDIAN_CITIES.map((c) => c.id);
var CityHubEnum = z.enum(CITY_HUB_TUPLE);
var GenderEnum = z.enum(["Woman", "Man", "Non-binary", "Prefer not to say", ""]);
var KycStatusEnum = z.enum([
  "Not Submitted",
  "Pending",
  "Under Review",
  "KYC Verified",
  "Rejected",
  "Expired",
  "Suspended",
  "Liveness Pending"
]);
var PhotoItemSchema = z.string().trim().max(45e4);
var RegisterSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email().max(120).optional().or(z.literal("")),
  phone: z.string().trim().min(8).max(20).optional().or(z.literal("")),
  password: z.string().min(6).max(100),
  city: CityHubEnum.default("Jaipur"),
  gender: GenderEnum.optional(),
  age: z.number().int().min(18).max(99).optional(),
  avatar: PhotoItemSchema.optional(),
  address: z.string().trim().max(240).optional(),
  neighborhood: z.string().trim().max(80).optional(),
  pincode: z.string().trim().max(12).optional(),
  bio: z.string().trim().max(600).optional(),
  whatsappOptIn: z.boolean().optional(),
  whatsappNumber: z.string().trim().max(25).optional().or(z.literal("")),
  ageConfirmed: z.literal(true),
  platonicConfirmed: z.literal(true)
}).refine((data) => Boolean(data.email && data.email.length > 0 || data.phone && data.phone.length >= 8), {
  message: "Please provide an email address or a valid mobile number.",
  path: ["email"]
});
var AnonymousRegisterSchema = z.object({
  name: z.string().trim().min(2).max(60).optional().or(z.literal("")),
  city: CityHubEnum.default("Jaipur"),
  gender: GenderEnum.optional(),
  age: z.number().int().min(18).max(99).optional(),
  ageConfirmed: z.literal(true),
  platonicConfirmed: z.literal(true)
});
var LoginSchema = z.object({
  identifier: z.string().trim().min(3).max(120),
  password: z.string().min(4).max(100)
});
var SupabaseSessionSchema = z.object({
  accessToken: z.string().trim().min(10),
  displayName: z.string().trim().min(2).max(60).optional(),
  city: CityHubEnum.optional(),
  ageConfirmed: z.literal(true).optional(),
  platonicConfirmed: z.literal(true).optional()
});
var CreateBookingSchema = z.object({
  companionId: z.string().trim().min(1).max(80),
  activityTitle: z.string().trim().min(2).max(120),
  dateLabel: z.string().trim().min(3).max(60),
  startTime: z.string().trim().min(3).max(30),
  durationHours: z.number().min(1).max(12),
  venueName: z.string().trim().min(2).max(140),
  paymentMethod: z.string().trim().min(2).max(120),
  paymentProofRef: z.string().trim().max(80).optional(),
  receiptUrl: PhotoItemSchema.optional(),
  platonicConsent: z.literal(true),
  publicVenueConsent: z.literal(true),
  idempotencyKey: z.string().trim().min(4).max(100).optional()
});
var CreateCompanionSchema = z.object({
  name: z.string().trim().min(2).max(60),
  age: z.number().int().min(18).max(80),
  tagline: z.string().trim().min(4).max(120),
  city: CityHubEnum,
  neighborhood: z.string().trim().min(2).max(100),
  hourlyRate: z.number().int().min(500).max(5e3),
  bio: z.string().trim().min(15).max(1e3),
  activities: z.array(z.string().trim().min(2).max(60)).min(1).max(8),
  languages: z.array(z.string().trim().min(2).max(30)).min(1).max(6).default(["English", "Hindi"]),
  availableToday: z.boolean().default(true),
  zeroRomanceOath: z.literal(true),
  publicVenuesOath: z.literal(true)
});
var SendMessageSchema = z.object({
  bookingId: z.string().trim().min(2).max(60).default("STH-JP-8842"),
  text: z.string().trim().min(1).max(600)
});
var CreateReviewSchema = z.object({
  bookingId: z.string().trim().min(2).max(60),
  rating: z.number().int().min(1).max(5),
  tags: z.array(z.string().trim().max(40)).max(8).default([]),
  comment: z.string().trim().min(3).max(300),
  boundaryFlagged: z.boolean().default(false)
});
var CreateTicketSchema = z.object({
  category: z.string().trim().min(3).max(80),
  bookingRef: z.string().trim().max(60).optional(),
  description: z.string().trim().min(5).max(1e3)
});
var AdminModerationDecisionSchema = z.object({
  status: z.enum(["approved", "changes_requested", "suspended"]),
  reason: z.string().trim().min(3).max(300)
});
var SubscribePlanSchema = z.object({
  planKey: z.string().trim().min(2).max(60),
  billingCycle: z.enum(["monthly", "annual"]).default("monthly"),
  paymentMethod: z.string().trim().max(120).optional(),
  paymentProofRef: z.string().trim().max(80).optional()
});
var AdminCompanionProfileInputSchema = z.object({
  name: z.string().trim().min(2).max(60),
  age: z.number().int().min(18).max(80),
  tagline: z.string().trim().min(4).max(120),
  city: CityHubEnum,
  neighborhood: z.string().trim().min(2).max(100),
  hourlyRate: z.number().int().min(500).max(5e3),
  minHours: z.number().int().min(1).max(8).default(2),
  vettingTier: z.number().int().min(1).max(4).default(3),
  verificationLabel: z.string().trim().min(3).max(80).optional(),
  bio: z.string().trim().min(15).max(2e3),
  extendedBio: z.string().trim().max(3e3).optional(),
  activities: z.array(z.string().trim().min(2).max(60)).min(1).max(10),
  interests: z.array(z.string().trim().min(2).max(80)).max(12).optional(),
  languages: z.array(z.string().trim().min(2).max(40)).min(1).max(10).default(["English", "Hindi"]),
  preferredVenues: z.array(z.string().trim().min(2).max(100)).max(8).optional(),
  avatar: z.string().trim().max(25e4).optional(),
  memberSince: z.string().trim().max(40).optional(),
  completionRate: z.string().trim().max(40).optional(),
  avgResponse: z.string().trim().max(40).optional(),
  status: z.enum(["draft", "pending_review", "approved", "changes_requested", "suspended"]).default("approved"),
  isSponsored: z.boolean().default(false),
  acceptingBookings: z.boolean().default(true),
  availableToday: z.boolean().default(true),
  weekendOnly: z.boolean().default(false)
});
var AdminBatchCompanionsSchema = z.object({
  profiles: z.array(AdminCompanionProfileInputSchema).min(1).max(50)
});
var PaymentConfigSchema = z.object({
  upiEnabled: z.boolean(),
  qrEnabled: z.boolean(),
  cardEnabled: z.boolean(),
  netbankingEnabled: z.boolean(),
  bankTransferEnabled: z.boolean().default(false),
  payAtVenueEnabled: z.boolean().default(false),
  planPaymentsEnabled: z.boolean().default(true),
  upiMerchantId: z.string().trim().max(100).default(""),
  upiMerchantName: z.string().trim().max(100).default(""),
  qrImageUrl: z.string().trim().max(25e4).default(""),
  qrCaption: z.string().trim().max(200).default("Scan with any UPI app"),
  bankAccountDetails: z.string().trim().max(500).default(""),
  paymentInstructions: z.string().trim().max(600).default(""),
  escrowBannerText: z.string().trim().max(500).default(""),
  platformFeeInr: z.number().int().min(0).max(2e3),
  gstPercent: z.number().min(0).max(28),
  minBookingHours: z.number().int().min(1).max(6),
  requirePaymentProofRef: z.boolean().default(false),
  notifyUsers: z.boolean().optional()
}).refine(
  (d) => d.upiEnabled || d.qrEnabled || d.cardEnabled || d.netbankingEnabled || d.bankTransferEnabled || d.payAtVenueEnabled,
  {
    message: "Enable at least one payment option so users can complete checkout.",
    path: ["qrEnabled"]
  }
);
var AdminPopupSchema = z.object({
  title: z.string().trim().min(2).max(140),
  subtitle: z.string().trim().max(180).default(""),
  body: z.string().trim().min(4).max(1e3),
  badgeText: z.string().trim().max(40).default("Update"),
  popupType: z.enum(["announcement", "promo", "safety_alert", "event", "payment_notice"]).default("announcement"),
  themeTone: z.enum(["terracotta", "teal", "obsidian", "amber", "glass"]).default("terracotta"),
  layout: z.enum(["center_modal", "bottom_sheet", "top_banner", "corner_toast"]).default("center_modal"),
  imageUrl: z.string().trim().max(25e4).default(""),
  promoCode: z.string().trim().max(40).optional().default(""),
  accentColor: z.string().trim().max(24).optional().default(""),
  maxWidth: z.enum(["sm", "md", "lg"]).optional().default("md"),
  showBackdrop: z.boolean().optional().default(true),
  ctaLabel: z.string().trim().max(60).default("Explore Now"),
  ctaActionType: z.enum(["route", "external_url", "open_auth", "whatsapp", "dismiss"]).default("route"),
  ctaTarget: z.string().trim().max(500).default("/companions"),
  secondaryCtaLabel: z.string().trim().max(60).default("Dismiss"),
  targetRoutes: z.array(z.string().trim().max(40)).min(1).default(["all"]),
  targetCity: z.enum(["All", "Jaipur", "Delhi NCR", "Bengaluru", "Mumbai", "Pune", "Ahmedabad"]).default("All"),
  targetAudience: z.enum(["all", "guests", "signed_in", "customers", "companions"]).default("all"),
  triggerMode: z.enum(["immediate", "delay", "exit_intent", "scroll_50"]).default("immediate"),
  delaySeconds: z.number().int().min(0).max(60).default(0),
  frequency: z.enum(["every_visit", "once_per_session", "once_per_day", "once_ever"]).default("once_per_session"),
  dismissible: z.boolean().default(true),
  priority: z.number().int().min(0).max(100).default(10),
  startsAt: z.string().trim().max(60).default(""),
  endsAt: z.string().trim().max(60).default(""),
  isActive: z.boolean().default(true)
});
var SubscriptionPlanAdminSchema = z.object({
  key: z.string().trim().min(2).max(60).optional(),
  name: z.string().trim().min(2).max(80),
  audience: z.enum(["customer", "companion"]),
  monthlyPriceInr: z.number().int().min(0).max(5e4),
  annualPriceInr: z.number().int().min(0).max(5e5),
  badge: z.string().trim().min(1).max(40).default("Standard"),
  highlighted: z.boolean().default(false),
  enquiriesLimit: z.number().int().min(1).max(1e4),
  features: z.array(z.string().trim().min(2).max(160)).min(1).max(12),
  active: z.boolean().default(true),
  description: z.string().trim().max(240).optional(),
  commissionNote: z.string().trim().max(120).optional(),
  sortOrder: z.number().int().min(0).max(1e3).optional()
});
var NotificationTypeEnum = z.string().trim().min(2).max(60).regex(/^[a-z0-9_]+$/, "Notification type key must contain lowercase letters, numbers, or underscores.");
var NotificationRuleSchema = z.object({
  type: NotificationTypeEnum,
  label: z.string().trim().min(2).max(100),
  description: z.string().trim().max(240).default(""),
  enabled: z.boolean(),
  inAppEnabled: z.boolean(),
  whatsappEnabled: z.boolean(),
  priority: z.enum(["normal", "important", "urgent"]).default("normal"),
  titleTemplate: z.string().trim().min(2).max(160),
  bodyTemplate: z.string().trim().min(4).max(600),
  ctaLabel: z.string().trim().max(50).optional(),
  ctaRoute: z.string().trim().max(120).optional(),
  isCustom: z.boolean().optional()
});
var NotificationConfigSchema = z.object({
  whatsappEnabled: z.boolean(),
  whatsappProvider: z.enum(["click_to_whatsapp", "webhook", "cloud_api"]),
  whatsappBusinessNumber: z.string().trim().min(6).max(25),
  whatsappWebhookUrl: z.string().trim().max(500).default(""),
  whatsappWebhookAuth: z.string().trim().max(300).optional().default(""),
  whatsappDefaultCountryCode: z.string().trim().min(1).max(6).default("+91"),
  rules: z.array(NotificationRuleSchema).min(1)
});
var MapServiceProviderEnum = z.enum([
  "carto_voyager",
  "carto_positron",
  "carto_dark_matter",
  "osm_standard",
  "esri_world_street",
  "esri_satellite",
  "opentopomap",
  "mapbox",
  "maptiler",
  "stadia_maps",
  "google_maps",
  "custom_xyz",
  "svg_offline"
]);
var MapConfigSchema = z.object({
  enabled: z.boolean().default(true),
  provider: MapServiceProviderEnum.default("carto_voyager"),
  darkProvider: MapServiceProviderEnum.default("carto_dark_matter"),
  autoMatchTheme: z.boolean().default(true),
  defaultZoom: z.number().int().min(4).max(18).default(13),
  minZoom: z.number().int().min(2).max(12).default(4),
  maxZoom: z.number().int().min(10).max(20).default(19),
  privacyRadiusMeters: z.number().int().min(150).max(2500).default(550),
  showCompanionsLayer: z.boolean().default(true),
  showSafeVenuesLayer: z.boolean().default(true),
  showGeofenceRings: z.boolean().default(true),
  showDistanceEstimator: z.boolean().default(true),
  enableUserLocation: z.boolean().default(true),
  enableExternalDirections: z.boolean().default(true),
  allowUserLayerSwitch: z.boolean().default(true),
  googleMapsApiKey: z.string().trim().max(240).default(""),
  googleMapsMapId: z.string().trim().max(120).default(""),
  mapboxAccessToken: z.string().trim().max(260).default(""),
  mapboxStyle: z.string().trim().max(120).default("mapbox/streets-v12"),
  maptilerApiKey: z.string().trim().max(160).default(""),
  maptilerStyle: z.string().trim().max(80).default("streets-v2"),
  stadiaApiKey: z.string().trim().max(160).default(""),
  customTileUrlTemplate: z.string().trim().max(600).default(""),
  customDarkTileUrlTemplate: z.string().trim().max(600).default(""),
  customAttribution: z.string().trim().max(240).default(""),
  privacyBannerText: z.string().trim().max(240).default(
    "Coarse neighborhood zones & verified public venues only \u2014 private residential addresses are never exposed."
  )
});
var AdminBroadcastNotificationSchema = z.object({
  type: NotificationTypeEnum.default("admin_broadcast"),
  title: z.string().trim().min(2).max(140),
  body: z.string().trim().min(4).max(600),
  priority: z.enum(["normal", "important", "urgent"]).default("important"),
  targetAudience: z.enum(["all", "customers", "companions", "city", "direct", "selected"]).default("all"),
  targetCity: CityHubEnum.optional(),
  targetUserIds: z.array(z.string().trim().min(1).max(80)).max(200).optional(),
  directPhoneOrEmail: z.string().trim().max(120).optional(),
  ctaLabel: z.string().trim().max(50).optional(),
  ctaRoute: z.string().trim().max(120).optional(),
  sendInApp: z.boolean().default(true),
  sendWhatsapp: z.boolean().default(true)
});
var UserNotificationPrefSchema = z.object({
  whatsappOptIn: z.boolean(),
  whatsappNumber: z.string().trim().min(8).max(25).optional()
});
var UserProfileUpdateSchema = z.object({
  displayName: z.string().trim().min(2).max(60),
  city: CityHubEnum,
  gender: GenderEnum.default(""),
  age: z.number().int().min(18).max(99).nullable().optional(),
  avatar: PhotoItemSchema.default(""),
  photos: z.array(PhotoItemSchema).max(6).default([]),
  address: z.string().trim().max(240).default(""),
  neighborhood: z.string().trim().max(80).default(""),
  pincode: z.string().trim().max(12).default(""),
  bio: z.string().trim().max(600).default(""),
  profession: z.string().trim().max(100).default(""),
  interests: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  languages: z.array(z.string().trim().min(1).max(30)).max(8).default([]),
  lookingFor: z.string().trim().max(100).default(""),
  emergencyContactName: z.string().trim().max(60).default(""),
  emergencyContactPhone: z.string().trim().max(25).default(""),
  legalName: z.string().trim().max(80).optional().default(""),
  pronouns: z.string().trim().max(40).optional().default(""),
  dob: z.string().trim().max(20).optional().default(""),
  state: z.string().trim().max(60).optional().default(""),
  country: z.string().trim().max(60).optional().default("India"),
  whatsappOptIn: z.boolean().default(true),
  whatsappNumber: z.string().trim().max(25).default("")
});
var UserCredentialsUpdateSchema = z.object({
  email: z.string().trim().email().max(120).optional().or(z.literal("")),
  phone: z.string().trim().min(8).max(20).optional().or(z.literal("")),
  currentPassword: z.string().max(100).optional().or(z.literal("")),
  newPassword: z.string().min(6).max(100).optional().or(z.literal(""))
}).refine(
  (data) => data.email !== void 0 || data.phone !== void 0 || Boolean(data.newPassword && data.newPassword.length >= 6),
  {
    message: "Provide an email, mobile number, or new password to update.",
    path: ["email"]
  }
);
var AdminUserCreateSchema = z.object({
  displayName: z.string().trim().min(2).max(60),
  email: z.string().trim().email().max(120).optional().or(z.literal("")),
  phone: z.string().trim().min(8).max(20).optional().or(z.literal("")),
  password: z.string().min(6).max(100).optional().or(z.literal("")),
  role: z.enum(["customer", "companion", "moderator", "admin"]).default("customer"),
  city: CityHubEnum.default("Jaipur"),
  gender: GenderEnum.optional().default(""),
  age: z.number().int().min(18).max(99).nullable().optional(),
  avatar: PhotoItemSchema.optional().default(""),
  photos: z.array(PhotoItemSchema).max(6).optional().default([]),
  address: z.string().trim().max(240).optional().default(""),
  neighborhood: z.string().trim().max(80).optional().default(""),
  pincode: z.string().trim().max(12).optional().default(""),
  bio: z.string().trim().max(600).optional().default(""),
  profession: z.string().trim().max(100).optional().default(""),
  interests: z.array(z.string().trim().min(1).max(40)).max(12).optional().default([]),
  languages: z.array(z.string().trim().min(1).max(40)).max(10).optional().default([]),
  lookingFor: z.string().trim().max(100).optional().default(""),
  emergencyContactName: z.string().trim().max(60).optional().default(""),
  emergencyContactPhone: z.string().trim().max(25).optional().default(""),
  legalName: z.string().trim().max(80).optional().default(""),
  pronouns: z.string().trim().max(40).optional().default(""),
  dob: z.string().trim().max(20).optional().default(""),
  state: z.string().trim().max(60).optional().default(""),
  country: z.string().trim().max(60).optional().default("India"),
  kycStatus: KycStatusEnum.default("Pending"),
  livenessCompleted: z.boolean().default(false),
  planKey: z.string().trim().min(2).max(60).default("customer-free"),
  enquiriesRemaining: z.number().int().min(0).max(5e3).default(2),
  enquiriesTotal: z.number().int().min(0).max(5e3).default(2),
  whatsappOptIn: z.boolean().default(true),
  whatsappNumber: z.string().trim().max(25).optional().or(z.literal("")),
  isAnonymous: z.boolean().default(false)
}).refine(
  (data) => data.isAnonymous || Boolean(data.email && data.email.length > 0 || data.phone && data.phone.length >= 8),
  {
    message: "Provide an email, mobile number, or mark as anonymous visitor.",
    path: ["email"]
  }
);
var AdminUserUpdateSchema = z.object({
  displayName: z.string().trim().min(2).max(60).optional(),
  email: z.string().trim().email().max(120).optional().or(z.literal("")),
  phone: z.string().trim().max(20).optional(),
  role: z.enum(["customer", "companion", "moderator", "admin"]).optional(),
  city: CityHubEnum.optional(),
  gender: GenderEnum.optional(),
  age: z.number().int().min(18).max(99).nullable().optional(),
  avatar: PhotoItemSchema.optional(),
  photos: z.array(PhotoItemSchema).max(6).optional(),
  address: z.string().trim().max(240).optional(),
  neighborhood: z.string().trim().max(80).optional(),
  pincode: z.string().trim().max(12).optional(),
  bio: z.string().trim().max(600).optional(),
  profession: z.string().trim().max(100).optional(),
  interests: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
  languages: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
  lookingFor: z.string().trim().max(100).optional(),
  emergencyContactName: z.string().trim().max(60).optional(),
  emergencyContactPhone: z.string().trim().max(25).optional(),
  legalName: z.string().trim().max(80).optional(),
  pronouns: z.string().trim().max(40).optional(),
  dob: z.string().trim().max(20).optional(),
  state: z.string().trim().max(60).optional(),
  country: z.string().trim().max(60).optional(),
  restrictedBooking: z.boolean().optional(),
  moderationNote: z.string().trim().max(400).optional(),
  kycStatus: KycStatusEnum.optional(),
  livenessCompleted: z.boolean().optional(),
  planKey: z.string().trim().min(2).max(60).optional(),
  enquiriesRemaining: z.number().int().min(0).max(5e3).optional(),
  enquiriesTotal: z.number().int().min(0).max(5e3).optional(),
  whatsappOptIn: z.boolean().optional(),
  whatsappNumber: z.string().trim().max(25).optional(),
  isDeleted: z.boolean().optional(),
  newPassword: z.string().min(6).max(100).optional().or(z.literal(""))
});
var ReportCreateSchema = z.object({
  targetType: z.enum(["user", "companion", "message", "booking"]),
  targetUserId: z.string().trim().max(80).optional(),
  targetCompanionId: z.string().trim().max(80).optional(),
  targetMessageId: z.string().trim().max(80).optional(),
  reason: z.string().trim().min(3).max(120),
  details: z.string().trim().max(800).default(""),
  evidenceUrl: PhotoItemSchema.optional()
});
var AdminReportDecisionSchema = z.object({
  status: z.enum(["under_review", "resolved", "dismissed"]),
  resolutionNote: z.string().trim().min(3).max(400),
  suspendTargetUser: z.boolean().optional()
});
var BlockUserSchema = z.object({
  reason: z.string().trim().max(240).optional().default("")
});
var RazorpayCreateOrderSchema = z.object({
  productType: z.enum(["physical_meetup", "digital_subscription"]),
  bookingId: z.string().trim().max(80).optional(),
  planKey: z.string().trim().max(60).optional(),
  billingCycle: z.enum(["monthly", "annual"]).optional().default("monthly")
});
var RazorpayVerifyPaymentSchema = z.object({
  orderId: z.string().trim().min(4).max(120),
  razorpayOrderId: z.string().trim().min(4).max(120),
  razorpayPaymentId: z.string().trim().min(4).max(120),
  razorpaySignature: z.string().trim().min(10).max(200)
});
var AdminPaymentDecisionSchema = z.object({
  decision: z.enum(["captured", "failed", "cancelled"]),
  note: z.string().trim().min(3).max(400)
});
var AdminRefundSchema = z.object({
  amountInr: z.number().int().min(1).max(5e5).optional(),
  reason: z.string().trim().min(3).max(400)
});
var BookingRescheduleSchema = z.object({
  dateLabel: z.string().trim().min(3).max(60),
  startTime: z.string().trim().min(3).max(30)
});
var DeviceTokenSchema = z.object({
  token: z.string().trim().min(16).max(500),
  platform: z.enum(["android", "ios", "web"]).default("android"),
  deviceLabel: z.string().trim().max(120).optional().default("")
});
var AccountDeletionRequestSchema = z.object({
  identifier: z.string().trim().min(3).max(120),
  reason: z.string().trim().max(500).optional().default("")
});
var ForgotPasswordRequestSchema = z.object({
  email: z.string().trim().email().max(120)
});
var CompanionSelfUpdateSchema = z.object({
  acceptingBookings: z.boolean().optional(),
  availableToday: z.boolean().optional(),
  weekendOnly: z.boolean().optional(),
  hourlyRate: z.number().int().min(300).max(5e4).optional(),
  tagline: z.string().trim().min(4).max(160).optional(),
  bio: z.string().trim().min(10).max(800).optional(),
  extendedBio: z.string().trim().max(2e3).optional(),
  city: z.enum(["Jaipur", "Delhi NCR", "Bengaluru", "Mumbai", "Pune", "Ahmedabad"]).optional()
});

// server/adminControlStore.ts
import crypto6 from "node:crypto";

// src/data/cmsContent.ts
var INITIAL_SUBSCRIPTION_PLANS = [
  {
    key: "customer-free",
    name: "Sathi Free",
    audience: "customer",
    monthlyPriceInr: 0,
    annualPriceInr: 0,
    badge: "Basic KYC",
    highlighted: false,
    enquiriesLimit: 2,
    features: [
      "Browse all approved city companions",
      "2 moderated enquiries per month",
      "Public-venue booking access",
      "Full report, block & safety tools"
    ],
    active: true
  },
  {
    key: "customer-plus",
    name: "Sathi Plus",
    audience: "customer",
    monthlyPriceInr: 499,
    annualPriceInr: 399,
    badge: "Most Popular",
    highlighted: true,
    enquiriesLimit: 10,
    features: [
      "10 moderated enquiries / month",
      "Advanced neighborhood & language filters",
      "Save up to 25 favorite companions",
      "Priority support & cancellation flexibility"
    ],
    active: true
  },
  {
    key: "customer-patron",
    name: "Sathi Patron",
    audience: "customer",
    monthlyPriceInr: 999,
    annualPriceInr: 799,
    badge: "Frequent Explorer",
    highlighted: false,
    enquiriesLimit: 100,
    features: [
      "Unlimited fair-use enquiries across 6 cities",
      "Saved search & availability alerts",
      "Priority booking assistance",
      "Complimentary venue coordination notes"
    ],
    active: true
  },
  {
    key: "companion-basic",
    name: "Verified Host",
    audience: "companion",
    monthlyPriceInr: 0,
    annualPriceInr: 0,
    badge: "Standard Host",
    highlighted: false,
    enquiriesLimit: 50,
    features: [
      "Public dossier listing after moderation",
      "Weekly & date-specific availability matrix",
      "Booking request acceptance & decline controls",
      "Standard 12% platform safety fee"
    ],
    active: true
  },
  {
    key: "companion-pro",
    name: "Pro Cultural Host",
    audience: "companion",
    monthlyPriceInr: 399,
    annualPriceInr: 319,
    badge: "Reduced Fee",
    highlighted: true,
    enquiriesLimit: 200,
    features: [
      "Reduced 6% platform service fee",
      "Sponsored discovery boost (clearly labelled)",
      "Analytics & conversion insights",
      "Multi-city hosting availability"
    ],
    active: true
  }
];
var CITY_SEO_GUIDES = [
  {
    slug: "jaipur",
    city: "Jaipur",
    headline: "Verified Platonic Companions in Jaipur (Pink City)",
    summary: "Explore stepwells, C-Scheme book cafes, Jawahar Kala Kendra theatre, and Johari Bazaar crafts with vetted Jaipur companions.",
    recommendedVenues: ["Caff\xE9 Palladio (C-Scheme)", "The Stepwell Cafe (Amer)", "Jawahar Kala Kendra (JLN Marg)"],
    topActivities: ["Heritage Walks", "Cafe Chats", "Bazaar Sourcing", "Movie & Theatre"],
    safetyTips: [
      "Meet in daylight or well-lit public cultural centers.",
      "Confirm venue check-in inside Sathi before departing."
    ]
  },
  {
    slug: "delhi-ncr",
    city: "Delhi NCR",
    headline: "Verified Platonic Companions in Delhi NCR",
    summary: "Discover Mandi House theatre outings, Lodhi Art District walks, and Khan Market coffee conversations with vetted local hosts.",
    recommendedVenues: ["Triveni Tea Terrace", "India Habitat Centre", "Khan Market"],
    topActivities: ["Movie & Theatre", "Heritage Walks", "Cafe Chats"],
    safetyTips: [
      "Use metro-accessible public hubs like Mandi House and Khan Market.",
      "Keep all itinerary discussions inside moderated Sathi chat."
    ]
  },
  {
    slug: "bengaluru",
    city: "Bengaluru",
    headline: "Verified Platonic Companions in Bengaluru",
    summary: "Book vetted hosts for Cubbon Park morning walks, Church Street bookstores, MAP Gallery visits, and Indiranagar specialty coffee.",
    recommendedVenues: ["MAP Museum Cafe", "Blossoms Book House Precinct", "Indiranagar 100ft Rd"],
    topActivities: ["Art Galleries", "Cafe Chats", "Heritage Walks"],
    safetyTips: [
      "Select busy public cafes and museum courtyards during peak hours.",
      "Report any boundary mismatch immediately from your booking view."
    ]
  },
  {
    slug: "mumbai",
    city: "Mumbai",
    headline: "Verified Platonic Companions in Mumbai",
    summary: "Join verified Mumbai curators and theatre buffs across Kala Ghoda galleries, Fort Art Deco walks, and Prithvi Cafe evenings.",
    recommendedVenues: ["Kala Ghoda Cafe", "Jehangir Art Gallery", "Prithvi Theatre Courtyard"],
    topActivities: ["Art Galleries", "Movie & Theatre", "Cafe Chats"],
    safetyTips: [
      "Choose verified cultural districts like Fort, Kala Ghoda, and Bandra West.",
      "Never shift meetup venues to private residences."
    ]
  },
  {
    slug: "pune",
    city: "Pune",
    headline: "Verified Platonic Companions in Pune",
    summary: "Connect with Koregaon Park book lovers, Deccan heritage walkers, and public cafe hosts across Pune.",
    recommendedVenues: ["Koregaon Park Cafes", "FC Road Bookstores", "Raja Dinkar Kelkar Museum"],
    topActivities: ["Cafe Chats", "Heritage Walks"],
    safetyTips: ["Stick to public cafes and museum precincts at all times."]
  },
  {
    slug: "ahmedabad",
    city: "Ahmedabad",
    headline: "Verified Platonic Companions in Ahmedabad",
    summary: "Explore CEPT architecture, Sabarmati cultural spaces, and historic pol walks with vetted local hosts.",
    recommendedVenues: ["CEPT Campus Courtyard", "Sabarmati Riverfront Promenade", "Manek Chowk Heritage Walk"],
    topActivities: ["Heritage Walks", "Art Galleries", "Cafe Chats"],
    safetyTips: ["Follow morning/daylight heritage walk timings inside public zones."]
  }
];
var ACTIVITY_SEO_GUIDES = [
  {
    slug: "heritage-walks",
    title: "Heritage Walks",
    category: "Heritage Walks",
    headline: "Guided Heritage & Architecture Walks with Local Hosts",
    description: "Stroll historic havelis, stepwells, museums, and art districts with architects and chroniclers\u2014strictly platonic and daylight-focused.",
    whatToExpect: [
      "Curated pedestrian routes in well-populated public monuments",
      "Local craft, urban planning, and cultural storytelling",
      "Zero tour-tout pressure or hidden shopping commissions"
    ]
  },
  {
    slug: "cafe-chats",
    title: "Cafe Chats",
    category: "Cafe Chats",
    headline: "Thoughtful Conversations at Pre-Vetted Public Cafes",
    description: "Share specialty coffee, book discussions, language practice, or career brainstorming in comfortable open-seating cafes.",
    whatToExpect: [
      "Pre-approved public cafes with open seating and CCTV visibility",
      "Clear 2-hour or 3-hour conversational sessions",
      "Transparent hourly rates with zero cash exchange at the table"
    ]
  },
  {
    slug: "movie-and-theatre",
    title: "Movie & Theatre",
    category: "Movie & Theatre",
    headline: "Theatre, Film Festival & Cultural Event Accompaniment",
    description: "Never miss an indie film screening, classical recital, or Jawahar Kala Kendra play simply because friends are busy.",
    whatToExpect: [
      "Public auditoriums, multiplexes, and cultural fests only",
      "Post-show coffee debrief in the venue courtyard",
      "Each attendee pays for their own ticket directly"
    ]
  },
  {
    slug: "art-galleries",
    title: "Art Galleries",
    category: "Art Galleries",
    headline: "Museum & Contemporary Art Gallery Companions",
    description: "Visit exhibitions with art curators, botanical illustrators, and museum docents across Jaipur, Delhi, Bengaluru, and Mumbai.",
    whatToExpect: [
      "Daytime gallery and museum tours",
      "Curatorial context and sketchbook walks",
      "Strict adherence to public venue guidelines"
    ]
  },
  {
    slug: "bazaar-sourcing",
    title: "Bazaar Sourcing",
    category: "Bazaar Sourcing",
    headline: "Local Craft, Textile & Bookstore Navigation",
    description: "Explore authentic handlooms, block prints, pottery, and indie bookstores with knowledgeable local companions.",
    whatToExpect: [
      "Daylight market routes through verified public bazaars",
      "Zero hidden vendor kickbacks\u2014pure conversational guidance",
      "Flexible pacing tailored to your interests"
    ]
  },
  {
    slug: "wedding-plus-one",
    title: "Wedding Plus-One",
    category: "Wedding Plus-One",
    headline: "Dignified Platonic Plus-One for Formal Events & Receptions",
    description: "Book Tier 3/Tier 4 vetted companions for formal banquets, corporate dinners, and family wedding receptions in public venues.",
    whatToExpect: [
      "Articulate, courteous social etiquette",
      "Strictly platonic boundaries affirmed before booking",
      "Pre-event venue verification and safety check-in"
    ]
  }
];
var BLOG_ARTICLES = [
  {
    slug: "why-strictly-platonic-social-companionship-matters-in-indian-cities",
    title: "Why Strictly Platonic Social Companionship Matters in Modern Indian Cities",
    category: "Community & Culture",
    readTime: "4 min read",
    publishedAt: "Nov 2026",
    summary: "From solo travelers exploring Jaipur stepwells to professionals attending theatre in Bengaluru, dignified platonic companionship bridges urban isolation safely.",
    body: [
      "Solo travel and remote work across Indian metros have created a clear gap: people want intelligent, respectful local company for museum walks, coffee dialogues, and cultural evenings without the ambiguity or pressure of dating apps.",
      "Sathi is engineered around three guardrails: mandatory 18+ eligibility, public-venue-only meetups, and transparent hourly rates settled outside cash exchanges.",
      "Neither identity verification nor badges are presented as an absolute guarantee of safety; instead, clear behavioral boundaries, in-app moderation, and one-tap block/report tools empower every participant."
    ]
  },
  {
    slug: "public-venues-safety-checklist-for-first-time-sathi-meetups",
    title: "The Public Venues Checklist for First-Time Sathi Meetups",
    category: "Safety & Trust",
    readTime: "3 min read",
    publishedAt: "Nov 2026",
    summary: "How to pick open-courtyard cafes, arrive independently, and keep every interaction comfortable and transparent.",
    body: [
      "Always confirm a well-known public venue\u2014such as Caff\xE9 Palladio, Jawahar Kala Kendra, or MAP Museum Cafe\u2014before confirming a request.",
      "Both participants arrange their own independent transportation to and from the venue. Never accept or ask for rides in private vehicles on a first meetup.",
      "Keep communication inside Sathi\u2019s moderated chat where phone numbers and off-app handles remain protected."
    ]
  },
  {
    slug: "understanding-dpdp-act-and-privacy-first-profiles",
    title: "How Sathi Protects Your Privacy Under India\u2019s DPDP Framework",
    category: "Privacy & Policy",
    readTime: "5 min read",
    publishedAt: "Nov 2026",
    summary: "Why legal names stay private, why exact home addresses are never collected, and how data minimization protects both customers and companions.",
    body: [
      "Traditional listing directories often expose raw phone numbers publicly. Sathi separates private account attributes from public companion dossiers.",
      "Public pages show display aliases, broad neighborhood zones, and approved activity formats\u2014never legal ID numbers, exact home coordinates, or private contact handles.",
      "Users can request data export or account deletion directly from their dashboard privacy settings."
    ]
  },
  {
    slug: "hire-a-friend-rent-girlfriend-boyfriend-app-website-india",
    title: "Rent a Girlfriend, Rent a Boyfriend & Hire a Friend App in India \u2014 How Safe Booking Works",
    category: "Platform Guide",
    readTime: "5 min read",
    publishedAt: "Dec 2026",
    summary: "Complete guide to hiring a friend, verified girlfriend companion, or boyfriend companion online in India via SathiSarthi \u2014 pricing, KYC, public caf\xE9s, and LGBTQ+ Safe Circle.",
    body: [
      "Searching for a trusted rent a girlfriend website, rent a boyfriend app, or hire a friend service in India? SathiSarthi connects 18+ adults with Govt-ID verified social companions across Jaipur, Delhi NCR, Bengaluru, Mumbai, Pune, and Ahmedabad\u2014purely for respectful, public-venue company.",
      "Whether you want to book a rent a gf hangout for coffee chats, hire a girlfriend companion for a weekend movie, hire a boyfriend friend for a wedding plus-one, or connect inside our judgement-free LGBTQ+ Safe Circle (Gay, Lesbian, Queer & Ally hosts), every booking happens online with transparent \u20B9500\u2013\u20B92,500/hr pricing.",
      "Unlike unverified classified sites, a genuine rental girlfriend website or hire a friend app must protect both sides: DigiLocker KYC & 3D Liveness checks, masked phone numbers inside moderated chat, platform-tracked digital booking payments, and strict no-dating, no-matrimony, public-places-only rules."
    ]
  },
  {
    slug: "rent-a-girlfriend-anime-manga-vs-real-life-india",
    title: "Kanojo, Okarishimasu (Rent-a-Girlfriend) Anime & Manga vs Real-Life Companionship in India",
    category: "Culture & Pop-Culture",
    readTime: "6 min read",
    publishedAt: "Dec 2026",
    summary: "Curious after watching Rent-a-Girlfriend (Kanojo, Okarishimasu) Seasons 1\u20134 or reading Reiji Miyajima\u2019s manga? Here is how the Japanese rental concept differs from verified platonic booking in India.",
    body: [
      "Creator Reiji Miyajima\u2019s hit manga and anime series Kanojo, Okarishimasu (widely searched as Rent-a-Girlfriend or Rent a GF) introduced millions of viewers across Season 1, Season 2, Season 3, Season 4, live action adaptations, and Hindi dubbed streams to Japanese rental girlfriend etiquette through characters like Chizuru Mizuhara (Chizuru Ichinose), Kazuya, Ruka Sarashina, Mami Nanami, and Sumi Sakurasawa.",
      "If you are looking for official Kanojo, Okarishimasu anime episodes (ep 1 to latest finale), Season 2 / Season 3 release guides, trailers, figures, or licensed manga chapters and volumes, always use official licensed anime streaming platforms and publishers rather than unsafe download sites.",
      "If the show sparked a real-world question\u2014\u201CDo verified rent a girlfriend or hire a boyfriend websites exist outside anime in India?\u201D\u2014the answer is yes through structured social companionship like SathiSarthi. Real-life bookings are strictly PG, platonic, non-sexual (never adult or uncensored), and limited strictly to open public caf\xE9s, bookstores, cinemas, and social events."
    ]
  },
  {
    slug: "japanese-rental-girlfriend-culture-explained-for-india",
    title: "Japanese Girlfriend Rental Rules Explained \u2014 And How SathiSarthi Adapts Trust for India",
    category: "Safety & Culture",
    readTime: "4 min read",
    publishedAt: "Dec 2026",
    summary: "How real-world Japanese rental girlfriend agencies enforce public-only etiquette, time tracking, and boundary rules\u2014and why SathiSarthi adds DigiLocker KYC and Escrow for Indian cities.",
    body: [
      "Real Japanese girlfriend rental and hire a friend services in Tokyo operate with firm public boundaries: no private residences, strict hourly scheduling, transparent etiquette, and advance online reservation.",
      "SathiSarthi brings that clear social structure to Indian cities while adding modern digital safeguards: mandatory 18+ age affirmation, Govt-ID KYC tiers, live GPS venue check-in, one-tap SOS support, and escrow protection so neither host nor guest deals with awkward cash handling.",
      "From solo professionals looking for Friday movie company to LGBTQ+ community members seeking welcoming caf\xE9 buddies, clear rules create comfortable, memorable everyday conversations."
    ]
  }
];

// src/data/sathiData.ts
var STEPWELL_LANDMARK_URL = "/assets/images/sathi-footer-bg.jpg";
var CITY_HUBS = ALL_INDIAN_CITIES.map((c) => ({
  id: c.id,
  label: c.label,
  state: c.state,
  count: c.count
}));
var CITY_NEIGHBORHOODS = ALL_INDIAN_CITIES.reduce(
  (acc, c) => {
    acc[c.id] = [...c.neighborhoods];
    return acc;
  },
  {}
);
var JAIPUR_VENUES = [
  {
    id: "cafe-palladio",
    name: "Caff\xE9 Palladio",
    area: "Santha Bagh, C-Scheme",
    city: "Jaipur",
    description: "High-visibility garden dining with ample security. Ideal for introductory discussions before entering old city bazaars.",
    image: "/assets/images/venue_palladio_jaipur.jpg",
    imageAlt: "Sunlit courtyard of Cafe Palladio in Jaipur with coral-peach arches and greenery",
    safetyNote: "GPS Check-in mandatory upon arrival",
    coordinates: "26.9021\xB0 N, 75.8087\xB0 E"
  },
  {
    id: "stepwell-cafe",
    name: "The Stepwell Cafe",
    area: "Near Amer Fort Steps",
    city: "Jaipur",
    description: "Overlooking the historic stepwell. Bustling heritage cafe with direct access to walking routes through Amer's historic quarters.",
    image: "/assets/images/sathi-footer-bg.jpg",
    imageAlt: "View from The Stepwell Cafe overlooking heritage sandstone courtyard in Jaipur",
    safetyNote: "CCTV monitored public perimeter",
    coordinates: "26.9248\xB0 N, 75.8246\xB0 E"
  },
  {
    id: "jkk-coffee",
    name: "Indian Coffee House (JKK)",
    area: "Jawahar Kala Kendra, JLN Marg",
    city: "Jaipur",
    description: "Charles Correa modernist red-brick arts center courtyard with thriving theatre, exhibitions, and open cafe seating.",
    image: "/assets/images/venue_garden_cafe_jaipur.jpg",
    imageAlt: "Open sunlit heritage arts center cafe seating in Jaipur",
    safetyNote: "Public cultural campus security",
    coordinates: "26.8768\xB0 N, 75.8091\xB0 E"
  }
];
var DEFAULT_AVAILABILITY = [
  {
    slotLabel: "Morning (09:30 AM \u2013 12:30 PM)",
    days: [
      { day: "Thu", dateLabel: "Dec 04", status: "booked", startTime: "09:30 AM" },
      { day: "Fri", dateLabel: "Dec 05", status: "available", startTime: "09:30 AM" },
      { day: "Sat", dateLabel: "Dec 06", status: "available", startTime: "09:30 AM" },
      { day: "Sun", dateLabel: "Dec 07", status: "available", startTime: "09:30 AM" }
    ]
  },
  {
    slotLabel: "Afternoon (01:30 PM \u2013 04:30 PM)",
    days: [
      { day: "Thu", dateLabel: "Dec 04", status: "available", startTime: "01:30 PM" },
      { day: "Fri", dateLabel: "Dec 05", status: "off", startTime: "01:30 PM" },
      { day: "Sat", dateLabel: "Dec 06", status: "available", startTime: "03:30 PM" },
      { day: "Sun", dateLabel: "Dec 07", status: "available", startTime: "01:30 PM" }
    ]
  },
  {
    slotLabel: "Twilight Walk (04:30 PM \u2013 07:00 PM)",
    days: [
      { day: "Thu", dateLabel: "Dec 04", status: "available", startTime: "04:30 PM" },
      { day: "Fri", dateLabel: "Dec 05", status: "available", startTime: "04:30 PM" },
      { day: "Sat", dateLabel: "Dec 06", status: "booked", startTime: "04:30 PM" },
      { day: "Sun", dateLabel: "Dec 07", status: "available", startTime: "04:30 PM" }
    ]
  }
];
var RAW_COMPANIONS = [
  {
    id: "aanya-s",
    name: "Aanya S.",
    age: 28,
    tagline: "Conservation Architect & Heritage Researcher",
    city: "Jaipur",
    neighborhood: "C-Scheme, Jaipur",
    neighborhoodKey: "c-scheme",
    rating: 4.96,
    reviewCount: 42,
    hourlyRate: 850,
    minHours: 2,
    vettingTier: 3,
    verificationLabel: "3D Liveness",
    languages: ["English", "Hindi", "French"],
    bio: "Passionate about Pink City courtyards, quiet stepwells, and artisan filter coffee. Love engaging conversations on urbanism, literature, and art.",
    extendedBio: "I trained as a restoration architect at CEPT Ahmedabad before returning home to the Walled City of Jaipur. Most tourists experience the Pink City through rushed auto rides and crowded palace ticket counters. I partner with mindful travelers, solo women professionals, and architecture enthusiasts who want to slow down, decode Rajput-Mughal stepwell engineering, and wander through quiet block-printing lanes.\n\nWhen I'm not documenting lime-plaster techniques (chuna) at Amer, I spend mornings at independent book cafes in C-Scheme or analyzing miniature painting techniques at Jawahar Kala Kendra. My companionship style is conversational, intellectually stimulating, thoroughly grounded in local history, and strictly platonic.",
    interests: [
      "\u{1F3DB}\uFE0F Haveli Conservation",
      "\u{1F4DA} South Asian Literature",
      "\u2615 Single-Origin Indian Coffees",
      "\u{1F3A8} Traditional Natural Dye Textiles",
      "\u{1F4D0} Vastu Vidya & Urban Grids"
    ],
    activities: ["Heritage Walks", "Art Galleries", "Coffee Chats"],
    activityCategories: ["Heritage Walks", "Art Galleries", "Cafe Chats", "Bazaar Sourcing", "Movie & Theatre"],
    preferredVenues: ["Caff\xE9 Palladio", "The Stepwell Cafe", "Jawahar Kala Kendra"],
    avatar: "/assets/images/aanya_jaipur_portrait.jpg",
    avatarAlt: "Synthetic editorial portrait of Aanya S. smiling over chai in a sunlit Jaipur cafe courtyard",
    availableToday: true,
    weekendOnly: false,
    memberSince: "Oct 2024",
    completionRate: "100% (42/42)",
    avgResponse: "~14 Minutes",
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: "heritage",
        title: "Heritage & Architectural Walk",
        category: "Heritage Walks",
        icon: "museum",
        badge: "Most Booked",
        description: "Deep dive through the old Pink City squares, Panna Meena Kund stepwell, or Albert Hall museum grounds with structural sketches and historical anecdotes.",
        duration: "2 \u2013 4 Hours",
        pace: "Paced & Pedestrian"
      },
      {
        id: "cafe",
        title: "Cafe Conversations & Book Exchanges",
        category: "Cafe Chats",
        icon: "coffee",
        badge: "Relaxed",
        description: "Engaging, thoughtful discourse over manual pours or mint tea at verified airy garden cafes. Perfect for reading companions and solo thinkers.",
        duration: "2 Hours",
        pace: "Seated & Public"
      },
      {
        id: "bazaar",
        title: "Bazaar & Craft Sourcing Guidance",
        category: "Bazaar Sourcing",
        icon: "palette",
        badge: "Curated",
        description: "Navigate Johari and Bapu Bazaars with an architect's discernment. Avoid tourist markups on authentic Dabu handprints, blue pottery, and brassware.",
        duration: "2 \u2013 3 Hours",
        pace: "Daylight Only"
      },
      {
        id: "theatre",
        title: "Theatre & Literature Meetup",
        category: "Movie & Theatre",
        icon: "theater_comedy",
        badge: "Evenings",
        description: "Accompaniment to cultural festivals, classical recitals, and independent plays at Jawahar Kala Kendra or Ravindra Manch public auditoriums.",
        duration: "2 \u2013 3.5 Hours",
        pace: "Ticketed Venues"
      }
    ],
    reviews: [
      {
        id: "r1",
        author: "Pooja S.",
        initials: "PS",
        rating: 5,
        date: "Nov 18, 2024",
        comment: "Traveling solo as a woman to Jaipur can occasionally feel overwhelming with persistent shop touts. Booking Aanya for an afternoon walk around Amer was the best choice I made. She knew every structural quirk of the stepwell and felt like an intellectual sister. Felt completely secure and respectful throughout.",
        activity: "Heritage & Architectural Walk",
        duration: "3 Hours"
      },
      {
        id: "r2",
        author: "Marcus K.",
        initials: "MK",
        rating: 5,
        date: "Nov 02, 2024",
        comment: "As an urban design researcher from Germany, having someone who could discuss Vidyadhar Bhattacharya's 1727 city plan over black coffee at Palladio was brilliant. Aanya is exceptionally articulate and dignified. Sathi\u2019s escrow system gave me total clarity on pricing.",
        activity: "Cafe Conversation",
        duration: "2 Hours"
      }
    ],
    availabilityMatrix: DEFAULT_AVAILABILITY
  },
  {
    id: "aarav-k",
    name: "Aarav K.",
    age: 29,
    tagline: "Cultural Walks \u2022 Chai Connoisseur",
    city: "Jaipur",
    neighborhood: "Civil Lines, Jaipur",
    neighborhoodKey: "civil-lines",
    rating: 4.8,
    reviewCount: 19,
    hourlyRate: 750,
    minHours: 2,
    vettingTier: 2,
    verificationLabel: "Tier 2 Govt ID",
    languages: ["Hindi", "Rajasthani", "English"],
    bio: "Specialized in navigating historic walled city bylanes, finding hidden street teas, and conversational language practice for travelers.",
    extendedBio: "Documentary photographer and lifelong Jaipur chronicler. Whether you want to explore morning spice markets around Chandpole, practice conversational Hindi/Rajasthani, or discuss documentary filmmaking over kulhad chai, every walk is paced around open public landmarks.",
    interests: ["\u{1F4F7} Street Photography", "\u{1FAD6} Artisanal Chai", "\u{1F5E3}\uFE0F Hindi & Marwari", "\u{1F3F0} Walled City Lore"],
    activities: ["City Guide", "Street Photography", "Language Practice"],
    activityCategories: ["Heritage Walks", "Cafe Chats"],
    preferredVenues: ["Gulab Ji Chai", "Albert Hall Precinct", "Hawa Mahal Square"],
    avatar: "/assets/images/aarav_jaipur_portrait.jpg",
    avatarAlt: "Synthetic editorial portrait of Aarav K. holding a camera strap inside a Jaipur sandstone courtyard",
    availableToday: true,
    weekendOnly: false,
    memberSince: "Jan 2025",
    completionRate: "98% (19/19)",
    avgResponse: "~18 Minutes",
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: "photo-walk",
        title: "Morning Heritage & Street Walk",
        category: "Heritage Walks",
        icon: "photo_camera",
        badge: "Popular",
        description: "Guided pedestrian route through Hawa Mahal Square, Tripolia Bazaar, and Albert Hall colonnades with composition tips.",
        duration: "2 \u2013 3 Hours",
        pace: "Active Walk"
      },
      {
        id: "chai-lang",
        title: "Chai & Conversational Hindi",
        category: "Cafe Chats",
        icon: "local_cafe",
        badge: "Relaxed",
        description: "Practical Hindi & Rajasthani etiquette sessions over freshly brewed masala chai at verified public tea houses.",
        duration: "2 Hours",
        pace: "Seated & Public"
      }
    ],
    reviews: [
      {
        id: "r-aarav-1",
        author: "Neha D.",
        initials: "ND",
        rating: 5,
        date: "Jan 12, 2025",
        comment: "Aarav knew every safe pedestrian shortcut around Albert Hall and helped me practice Hindi without feeling self-conscious.",
        activity: "Morning Heritage & Street Walk",
        duration: "2 Hours"
      }
    ],
    availabilityMatrix: DEFAULT_AVAILABILITY
  },
  {
    id: "pooja-r",
    name: "Pooja R.",
    age: 26,
    tagline: "Fashion Stylist \u2022 PR Consultant",
    city: "Jaipur",
    neighborhood: "C-Scheme & Delhi NCR",
    neighborhoodKey: "c-scheme",
    rating: 5,
    reviewCount: 34,
    hourlyRate: 950,
    minHours: 2,
    vettingTier: 4,
    verificationLabel: "Police Clearance Declared",
    languages: ["English", "Hindi", "Punjabi"],
    bio: "Experienced wedding plus-one companion and traditional handloom textile curator. Seamless etiquette for family events and formal banquets.",
    extendedBio: "Editorial stylist and former corporate communications lead. I accompany out-of-town guests as a dignified, strictly platonic plus-one at formal social galas, gallery openings, and heritage craft shopping trips across Johari Bazaar and Bapu Bazaar.",
    interests: ["\u{1F9F5} Handloom Textiles", "\u{1F490} Event Etiquette", "\u{1F3A8} Contemporary Art", "\u2615 High-Tea Lounges"],
    activities: ["Wedding Plus-One", "Shopping & Textiles", "Cafe Exploration"],
    activityCategories: ["Wedding Plus-One", "Bazaar Sourcing", "Cafe Chats"],
    preferredVenues: ["Narain Niwas Courtyard", "Bapu Bazaar", "Rambagh Lounge"],
    avatar: "/assets/images/pooja_jaipur_portrait.jpg",
    avatarAlt: "Synthetic editorial portrait of Pooja R. in a sunlit Jaipur sandstone garden courtyard",
    availableToday: true,
    weekendOnly: true,
    memberSince: "Aug 2024",
    completionRate: "100% (34/34)",
    avgResponse: "~10 Minutes",
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: "wedding-plus-one",
        title: "Formal Event & Wedding Plus-One",
        category: "Wedding Plus-One",
        icon: "celebration",
        badge: "Top Rated",
        description: "Gracious, articulate platonic accompaniment for receptions, gallery launches, and formal banquets in public venues.",
        duration: "3 \u2013 4 Hours",
        pace: "Public Events"
      },
      {
        id: "textile-sourcing",
        title: "Johari Bazaar Textile Trail",
        category: "Bazaar Sourcing",
        icon: "shopping_bag",
        badge: "Curated",
        description: "Guided sourcing for Bagru handblocks, Kota Doria sarees, and heirloom silver craft with fair local pricing.",
        duration: "2 \u2013 3 Hours",
        pace: "Daylight Only"
      }
    ],
    reviews: [
      {
        id: "r-pooja-1",
        author: "Siddharth M.",
        initials: "SM",
        rating: 5,
        date: "Dec 10, 2024",
        comment: "Attended a corporate heritage dinner in Jaipur and needed a poised conversationalist. Pooja was punctual, gracious, and completely professional.",
        activity: "Formal Event & Wedding Plus-One",
        duration: "3 Hours"
      }
    ],
    availabilityMatrix: DEFAULT_AVAILABILITY
  },
  {
    id: "kabir-m",
    name: "Kabir M.",
    age: 31,
    tagline: "Tech Consultant \u2022 Cinephile",
    city: "Jaipur",
    neighborhood: "Malviya Nagar, Jaipur",
    neighborhoodKey: "malviya-nagar",
    rating: 4.8,
    reviewCount: 22,
    hourlyRate: 700,
    minHours: 2,
    vettingTier: 3,
    verificationLabel: "Liveness Verified",
    languages: ["English", "Hindi"],
    bio: "Independent cinema aficionado and tech geek. Great for film festival screenings, tech talk over pour-overs, or theatre performances.",
    extendedBio: "Product architect who spends weekends watching parallel cinema at Raj Mandir, catching experimental theatre at Jawahar Kala Kendra, and geeking out over specialty pour-over coffee.",
    interests: ["\u{1F3AC} Parallel Cinema", "\u2615 Specialty Pour-Over", "\u{1F4BB} Product & AI Ethics", "\u{1F3AD} JKK Theatre"],
    activities: ["Film Festivals", "Tech Discussions", "Pour-over Coffee"],
    activityCategories: ["Movie & Theatre", "Cafe Chats", "Art Galleries"],
    preferredVenues: ["Curious Life Coffee", "Raj Mandir Cinema", "WTP Common Lounge"],
    avatar: "/assets/images/kabir_jaipur_portrait.jpg",
    avatarAlt: "Synthetic editorial portrait of Kabir M. outside a sunlit Jaipur bookstore cafe",
    availableToday: true,
    weekendOnly: false,
    memberSince: "Nov 2024",
    completionRate: "100% (22/22)",
    avgResponse: "~12 Minutes",
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: "cinema-companion",
        title: "Cinema & Theatre Evening",
        category: "Movie & Theatre",
        icon: "theaters",
        badge: "Popular",
        description: "Catching indie screenings or evening theatre at Jawahar Kala Kendra followed by a coffee debrief in the open courtyard.",
        duration: "2.5 \u2013 3 Hours",
        pace: "Public Auditorium"
      },
      {
        id: "coffee-debate",
        title: "Pour-Over Coffee & Ideas",
        category: "Cafe Chats",
        icon: "coffee",
        badge: "Relaxed",
        description: "Focused conversation on books, cinema, or startup product craft at Malviya Nagar specialty roasteries.",
        duration: "2 Hours",
        pace: "Seated & Public"
      }
    ],
    reviews: [
      {
        id: "r-kabir-1",
        author: "Aarav S.",
        initials: "AS",
        rating: 5,
        date: "Jan 04, 2025",
        comment: "Booked Kabir for a play at JKK and coffee afterwards. Thoughtful conversation and zero awkwardness.",
        activity: "Cinema & Theatre Evening",
        duration: "2.5 Hours"
      }
    ],
    availabilityMatrix: DEFAULT_AVAILABILITY
  },
  {
    id: "vikram-p",
    name: "Vikram P.",
    age: 34,
    tagline: "Literary Critic \u2022 Bookstore Explorer",
    city: "Jaipur",
    neighborhood: "Old City & C-Scheme",
    neighborhoodKey: "old-city",
    rating: 4.9,
    reviewCount: 29,
    hourlyRate: 800,
    minHours: 2,
    vettingTier: 4,
    verificationLabel: "Tier 4 Legal Oath",
    languages: ["English", "Hindi", "Punjabi"],
    bio: "Literary editor and avid walker. Let us explore Jaipur literature spots, quiet museum galleries, and heritage bookshops.",
    extendedBio: "Independent book editor who helps visiting scholars and solo travelers discover Jaipur\u2019s literary salons, manuscript archives, and heritage tea rooms.",
    interests: ["\u{1F4D6} Literary Fiction", "\u{1F3DB}\uFE0F Museum Galleries", "\u2615 Filter Coffee"],
    activities: ["Art Galleries", "Cafe Chats", "Heritage Walks"],
    activityCategories: ["Art Galleries", "Cafe Chats", "Heritage Walks"],
    preferredVenues: ["Cafe Palladio", "Full Circle Bookstore", "Albert Hall"],
    avatar: "/assets/images/vikram_jaipur_portrait.jpg",
    avatarAlt: "Synthetic editorial portrait of Vikram P. seated at a sunlit Jaipur outdoor cafe",
    availableToday: false,
    weekendOnly: true,
    memberSince: "Sep 2024",
    completionRate: "100% (29/29)",
    avgResponse: "~20 Minutes",
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: "book-trail",
        title: "Bookstore & Literary Walk",
        category: "Cafe Chats",
        icon: "menu_book",
        badge: "Curated",
        description: "Browse indie bookshops and discuss South Asian essays over afternoon coffee.",
        duration: "2 Hours",
        pace: "Relaxed"
      }
    ],
    reviews: [],
    availabilityMatrix: DEFAULT_AVAILABILITY
  },
  {
    id: "meera-v",
    name: "Meera V.",
    age: 27,
    tagline: "Botanical Illustrator \u2022 Museum Docent",
    city: "Bengaluru",
    neighborhood: "Indiranagar & Church Street",
    neighborhoodKey: "indiranagar",
    rating: 4.95,
    reviewCount: 31,
    hourlyRate: 900,
    minHours: 2,
    vettingTier: 3,
    verificationLabel: "3D Liveness",
    languages: ["English", "Malayalam", "Kannada", "Hindi"],
    bio: "Weekend Cubbon Park sketching walks, Blossoms Book House browsing, and filter coffee conversations in Indiranagar.",
    extendedBio: "Trained botanical illustrator and museum docent at MAP Bengaluru. I host relaxed, strictly platonic gallery walks, bookstore outings, and specialty coffee meetups.",
    interests: ["\u{1F33F} Cubbon Park Walks", "\u{1F3A8} MAP Gallery", "\u2615 Third-Wave Coffee"],
    activities: ["Art Galleries", "Cafe Chats", "Heritage Walks"],
    activityCategories: ["Art Galleries", "Cafe Chats", "Heritage Walks"],
    preferredVenues: ["MAP Museum Cafe", "Third Wave Church St", "Matteo Coffea"],
    avatar: "/assets/images/meera_bengaluru_portrait.jpg",
    avatarAlt: "Synthetic editorial portrait of Meera V. at a sunlit Bengaluru outdoor coffee patio",
    availableToday: true,
    weekendOnly: false,
    memberSince: "Oct 2024",
    completionRate: "100% (31/31)",
    avgResponse: "~10 Minutes",
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: "map-tour",
        title: "MAP Gallery & Cubbon Walk",
        category: "Art Galleries",
        icon: "palette",
        badge: "Most Booked",
        description: "Explore modern Indian art exhibits followed by coffee on Church Street.",
        duration: "2 \u2013 3 Hours",
        pace: "Paced & Pedestrian"
      }
    ],
    reviews: [],
    availabilityMatrix: DEFAULT_AVAILABILITY
  },
  {
    id: "rohan-d",
    name: "Rohan D.",
    age: 30,
    tagline: "Theatre Actor \u2022 Delhi Heritage Chronicler",
    city: "Delhi NCR",
    neighborhood: "Hauz Khas & Mandi House",
    neighborhoodKey: "hauz-khas",
    rating: 4.88,
    reviewCount: 27,
    hourlyRate: 850,
    minHours: 2,
    vettingTier: 4,
    verificationLabel: "Tier 4 Legal Oath",
    languages: ["English", "Hindi", "Punjabi"],
    bio: "Kamani Auditorium theatre companion, Lodhi Art District walks, and Triveni Terrace Tea discussions.",
    extendedBio: "Stage actor and urban historian based in New Delhi. Available for evening plays at Mandi House, Lodhi Colony mural tours, and quiet museum afternoons.",
    interests: ["\u{1F3AD} Mandi House Theatre", "\u{1F3DB}\uFE0F Lodhi Murals", "\u{1FAD6} Triveni Terrace"],
    activities: ["Movie & Theatre", "Heritage Walks", "Cafe Chats"],
    activityCategories: ["Movie & Theatre", "Heritage Walks", "Cafe Chats"],
    preferredVenues: ["Triveni Tea Terrace", "India Habitat Centre", "Khan Market Perch"],
    avatar: "/assets/images/rohan_delhi_portrait.jpg",
    avatarAlt: "Synthetic editorial portrait of Rohan D. smiling in a sunlit Delhi arts courtyard",
    availableToday: true,
    weekendOnly: false,
    memberSince: "Nov 2024",
    completionRate: "100% (27/27)",
    avgResponse: "~15 Minutes",
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: "mandi-house",
        title: "Mandi House Theatre & Chai",
        category: "Movie & Theatre",
        icon: "theater_comedy",
        badge: "Evenings",
        description: "Evening theatre performance followed by discussion at Triveni Tea Terrace.",
        duration: "3 Hours",
        pace: "Public Auditorium"
      }
    ],
    reviews: [],
    availabilityMatrix: DEFAULT_AVAILABILITY
  },
  {
    id: "ananya-t",
    name: "Ananya T.",
    age: 29,
    tagline: "Art Curator \u2022 Kala Ghoda Guide",
    city: "Mumbai",
    neighborhood: "Fort & Kala Ghoda",
    neighborhoodKey: "fort",
    rating: 4.94,
    reviewCount: 36,
    hourlyRate: 1100,
    minHours: 2,
    vettingTier: 3,
    verificationLabel: "3D Liveness",
    languages: ["English", "Marathi", "Konkani", "Hindi"],
    bio: "Jehangir Art Gallery walks, Prithvi Theatre evenings, and quiet heritage cafes in South Mumbai.",
    extendedBio: "Contemporary art curator specializing in Bombay modernist architecture and independent theatre circles.",
    interests: ["\u{1F5BC}\uFE0F Kala Ghoda Galleries", "\u{1F3AD} Prithvi Cafe", "\u{1F3DB}\uFE0F Art Deco Walk"],
    activities: ["Art Galleries", "Movie & Theatre", "Cafe Chats"],
    activityCategories: ["Art Galleries", "Movie & Theatre", "Cafe Chats"],
    preferredVenues: ["Kala Ghoda Cafe", "Jehangir Art Gallery", "Horniman Circle"],
    avatar: "/assets/images/ananya_mumbai_portrait.jpg",
    avatarAlt: "Synthetic editorial portrait of Ananya T. at a sunlit Kala Ghoda outdoor cafe",
    availableToday: true,
    weekendOnly: false,
    memberSince: "Aug 2024",
    completionRate: "100% (36/36)",
    avgResponse: "~11 Minutes",
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: "kala-ghoda",
        title: "Kala Ghoda Art & Deco Walk",
        category: "Art Galleries",
        icon: "palette",
        badge: "Most Booked",
        description: "Gallery hopping around Fort and Horniman Circle in broad daylight.",
        duration: "2 \u2013 3 Hours",
        pace: "Pedestrian"
      }
    ],
    reviews: [],
    availabilityMatrix: DEFAULT_AVAILABILITY
  },
  {
    id: "diya-n",
    name: "Diya N.",
    age: 25,
    tagline: "UX Designer \u2022 Koregaon Park Cafe & Arcade Buddy",
    city: "Pune",
    neighborhood: "Koregaon Park & Kalyani Nagar",
    neighborhoodKey: "koregaon",
    rating: 4.91,
    reviewCount: 24,
    hourlyRate: 750,
    minHours: 2,
    vettingTier: 3,
    verificationLabel: "3D Liveness",
    languages: ["English", "Marathi", "Hindi"],
    bio: "Always up for board games on FC Road, filter coffee in Koregaon Park, multiplex movies, or helping Pune newcomers settle in.",
    extendedBio: "Product designer living in Koregaon Park who loves welcoming new students, tech hires, and solo visitors to Pune with honest local recs and relaxed public cafe conversations.",
    interests: ["\u2615 Koregaon Cafes", "\u{1F3B2} Board Games", "\u{1F3AC} Indie Cinema", "\u{1F6CD}\uFE0F FC Road Strolls"],
    activities: ["Cafe Chats", "Movie & Theatre", "Bazaar Sourcing"],
    activityCategories: ["Cafe Chats", "Movie & Theatre", "Bazaar Sourcing", "Wedding Plus-One"],
    preferredVenues: ["Chitale & FC Road Cafes", "Third Wave Koregaon Park", "Pavilion Mall Atrium"],
    avatar: "/assets/images/diya_pune_portrait.jpg",
    avatarAlt: "Editorial portrait of Diya, a friendly Indian woman at a sunlit Koregaon Park cafe in Pune",
    availableToday: true,
    weekendOnly: false,
    memberSince: "Dec 2024",
    completionRate: "100% (24/24)",
    avgResponse: "~12 Minutes",
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: "kp-cafe",
        title: "Koregaon Park Coffee & Games",
        category: "Cafe Chats",
        icon: "coffee",
        badge: "Most Booked",
        description: "Unwind at open garden cafes or board game lounges in Koregaon Park & Viman Nagar.",
        duration: "2 \u2013 3 Hours",
        pace: "Seated & Public"
      }
    ],
    reviews: [],
    availabilityMatrix: DEFAULT_AVAILABILITY
  },
  {
    id: "kunal-v",
    name: "Kunal V.",
    age: 28,
    tagline: "Urban Architect \u2022 Heritage Pols & Startup Coffee",
    city: "Ahmedabad",
    neighborhood: "Navrangpura & CEPT Campus",
    neighborhoodKey: "navrangpura",
    rating: 4.89,
    reviewCount: 18,
    hourlyRate: 700,
    minHours: 2,
    vettingTier: 3,
    verificationLabel: "3D Liveness",
    languages: ["English", "Gujarati", "Hindi"],
    bio: "CEPT architecture alumnus for Sabarmati Riverfront evening walks, Sindhu Bhavan coffee pitches, and old pol heritage trails.",
    extendedBio: "Independent urban researcher offering calm, conversational company around Navrangpura cafes, book fairs, and Ahmedabad heritage walkways.",
    interests: ["\u{1F3DB}\uFE0F Old Pol Architecture", "\u2615 SBR Specialty Coffee", "\u{1F4BC} Startup Ideas"],
    activities: ["Heritage Walks", "Cafe Chats", "Art Galleries"],
    activityCategories: ["Heritage Walks", "Cafe Chats", "Art Galleries", "Movie & Theatre"],
    preferredVenues: ["CEPT Campus Plaza", "Sindhu Bhavan Open Cafes", "Sabarmati Riverfront"],
    avatar: "/assets/images/kunal_ahmedabad_portrait.jpg",
    avatarAlt: "Editorial portrait of Kunal, a friendly Indian man outside a brick heritage cafe in Navrangpura Ahmedabad",
    availableToday: true,
    weekendOnly: false,
    memberSince: "Jan 2025",
    completionRate: "100% (18/18)",
    avgResponse: "~15 Minutes",
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: "pol-walk",
        title: "CEPT & Heritage Pol Walk",
        category: "Heritage Walks",
        icon: "tour",
        badge: "Popular",
        description: "Daylight walk along Ahmedabad carved wooden pols followed by Navrangpura filter coffee.",
        duration: "2 \u2013 3 Hours",
        pace: "Paced & Pedestrian"
      }
    ],
    reviews: [],
    availabilityMatrix: DEFAULT_AVAILABILITY
  },
  {
    id: "riya-lgbtq-bom",
    name: "Riya K.",
    age: 26,
    tagline: "LGBTQ+ Safe Circle \u2022 Lesbian & Queer Book & Cafe Host",
    city: "Mumbai",
    neighborhood: "Bandra West & Pali Hill",
    neighborhoodKey: "bandra",
    rating: 4.95,
    reviewCount: 22,
    hourlyRate: 900,
    minHours: 2,
    vettingTier: 3,
    verificationLabel: "3D Liveness",
    languages: ["English", "Hindi", "Marathi"],
    communityTags: ["lgbtq", "lesbian", "queer", "ally"],
    bio: "Warm, judgement-free friend for Lesbian, Queer & LGBTQ+ folks and allies in Mumbai \u2014 public caf\xE9s, indie films, Bandra art walks & safe event plus-ones.",
    extendedBio: "Independent bookstore curator & LGBTQ+ community organizer hosting 100% platonic, confidential, respectful coffee chats, queer literature meetups, and public cinema outings in Mumbai.",
    interests: ["\u{1F3F3}\uFE0F\u200D\u{1F308} LGBTQ+ Safe Space", "\u2615 Bandra Open Cafes", "\u{1F3AC} Indie Cinema"],
    activities: ["Cafe Chats", "Movie & Theatre", "Art Galleries"],
    activityCategories: ["Cafe Chats", "Movie & Theatre", "Art Galleries", "Wedding Plus-One"],
    preferredVenues: ["Bandra West Birdsong Cafe", "Subko Mary Lodge", "Kala Ghoda Cafe"],
    avatar: "/assets/images/riya_mumbai_lgbtq_portrait.jpg",
    avatarAlt: "Synthetic editorial portrait of Riya K. smiling warmly inside a sunlit Bandra indie bookstore cafe",
    availableToday: true,
    weekendOnly: false,
    memberSince: "Nov 2025",
    completionRate: "100% (22/22)",
    avgResponse: "~12 Minutes",
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: "bandra-queer-cafe",
        title: "LGBTQ+ Safe Cafe & Indie Film Hangout",
        category: "Cafe Chats",
        icon: "coffee",
        badge: "LGBTQ+ Safe",
        description: "Open, supportive public cafe conversation or indie screening with zero judgement.",
        duration: "2 \u2013 3 Hours",
        pace: "Relaxed & Friendly"
      }
    ],
    reviews: [],
    availabilityMatrix: DEFAULT_AVAILABILITY
  },
  {
    id: "dev-lgbtq-blr",
    name: "Dev A.",
    age: 27,
    tagline: "LGBTQ+ Community Host \u2022 Gay & Queer Social Friend",
    city: "Bengaluru",
    neighborhood: "Indiranagar & Church Street",
    neighborhoodKey: "indiranagar",
    rating: 4.93,
    reviewCount: 19,
    hourlyRate: 850,
    minHours: 2,
    vettingTier: 3,
    verificationLabel: "3D Liveness",
    languages: ["English", "Tamil", "Kannada", "Hindi"],
    communityTags: ["lgbtq", "gay", "queer", "ally"],
    bio: "Friendly, vetted social companion for Gay men, Queer community newcomers & Pride allies in Bengaluru \u2014 coffee, comedy nights & dignified event plus-ones.",
    extendedBio: "Product designer & Pride volunteer welcoming newcomers and LGBTQ+ members for safe, zero-awkwardness public caf\xE9 talks, Church Street book trails, and comedy evenings.",
    interests: ["\u{1F3F3}\uFE0F\u200D\u{1F308} Gay & Queer Circle", "\u2615 Indiranagar Coffee", "\u{1F3AD} Standup & Theatre"],
    activities: ["Cafe Chats", "Movie & Theatre", "Wedding Plus-One"],
    activityCategories: ["Cafe Chats", "Movie & Theatre", "Heritage Walks", "Wedding Plus-One"],
    preferredVenues: ["Third Wave Indiranagar", "Matteo Coffea Church St", "Cubbon Park Walk"],
    avatar: "/assets/images/dev_bengaluru_lgbtq_portrait.jpg",
    avatarAlt: "Synthetic editorial portrait of Dev A. smiling at a sunlit Church Street cafe patio in Bengaluru",
    availableToday: true,
    weekendOnly: false,
    memberSince: "Dec 2025",
    completionRate: "100% (19/19)",
    avgResponse: "~10 Minutes",
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: "blr-pride-coffee",
        title: "Pride-Friendly Coffee & City Hangout",
        category: "Cafe Chats",
        icon: "coffee",
        badge: "LGBTQ+ Safe",
        description: "Supportive 1-on-1 platonic conversation in busy Church Street / Indiranagar cafes.",
        duration: "2 Hours",
        pace: "Friendly & Confidential"
      }
    ],
    reviews: [],
    availabilityMatrix: DEFAULT_AVAILABILITY
  },
  {
    id: "zoya-lgbtq-del",
    name: "Zoya M.",
    age: 28,
    tagline: "Queer, Non-Binary & Lesbian Inclusive Art & Event Companion",
    city: "Delhi NCR",
    neighborhood: "Hauz Khas & India Habitat",
    neighborhoodKey: "hauz-khas",
    rating: 4.94,
    reviewCount: 24,
    hourlyRate: 950,
    minHours: 2,
    vettingTier: 4,
    verificationLabel: "Tier 4 Legal Oath",
    languages: ["English", "Urdu", "Bengali", "Hindi"],
    communityTags: ["lgbtq", "lesbian", "gay", "queer", "ally"],
    bio: "Welcoming LGBTQ+, Queer & Non-Binary platonic host in Delhi NCR \u2014 gallery openings, Pride events, safe public caf\xE9s & dignified family/office event plus-one.",
    extendedBio: "Visual researcher & queer arts facilitator offering confidential, strictly platonic company at Mandi House plays, Hauz Khas cafes, and social celebrations where you want a trusted ally.",
    interests: ["\u{1F3F3}\uFE0F\u200D\u{1F308} Queer & Lesbian Safe", "\u{1F5BC}\uFE0F Lodhi Art & Habitat", "\u{1F490} Event Plus-One"],
    activities: ["Art Galleries", "Cafe Chats", "Wedding Plus-One", "Movie & Theatre"],
    activityCategories: ["Art Galleries", "Cafe Chats", "Wedding Plus-One", "Movie & Theatre"],
    preferredVenues: ["India Habitat Centre", "Triveni Tea Terrace", "Khan Market Blue Tokai"],
    avatar: "/assets/images/zoya_delhi_lgbtq_portrait.jpg",
    avatarAlt: "Synthetic editorial portrait of Zoya M. smiling in a bright New Delhi art gallery courtyard",
    availableToday: true,
    weekendOnly: false,
    memberSince: "Oct 2025",
    completionRate: "100% (24/24)",
    avgResponse: "~14 Minutes",
    publicSpots: JAIPUR_VENUES,
    permittedActivities: [
      {
        id: "del-queer-art",
        title: "Safe Art Walk & LGBTQ+ Social Plus-One",
        category: "Art Galleries",
        icon: "palette",
        badge: "LGBTQ+ Safe",
        description: "Gallery afternoon, cafe hangout, or respectful social event companion in Delhi NCR.",
        duration: "2 \u2013 4 Hours",
        pace: "Safe & Courteous"
      }
    ],
    reviews: [],
    availabilityMatrix: DEFAULT_AVAILABILITY
  }
];
var INITIAL_COMPANIONS = RAW_COMPANIONS.map((c) => ({
  ...c,
  slug: `${c.name}-${c.city}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""),
  status: "approved",
  isDemo: true,
  acceptingBookings: true
}));
var INITIAL_BOOKINGS = [
  {
    id: "STH-JP-8842",
    companionId: "aanya-s",
    companionName: "Aanya S.",
    companionRole: "Heritage & Art Walk \u2022 Jaipur Old City",
    companionAvatar: "/assets/images/aanya_jaipur_portrait.jpg",
    companionRating: 4.96,
    companionWalks: 48,
    activityTitle: "Heritage & Art Walk",
    venueName: "The Stepwell Cafe (Main Courtyard)",
    venueArea: "Chand Baori Area, Amer, Jaipur",
    dateLabel: "Today, Nov 29",
    timeRange: "3:30 PM \u2013 5:30 PM",
    durationHours: 2,
    escrowAmount: 1877,
    status: "live",
    remainingMinutes: 38,
    coordinates: "26.9248\xB0 N, 75.8246\xB0 E"
  },
  {
    id: "STH-JP-8891",
    companionId: "kabir-m",
    companionName: "Kabir M.",
    companionRole: "Arch-Walk & Contemporary Theater",
    companionAvatar: "/assets/images/kabir_jaipur_portrait.jpg",
    companionRating: 4.8,
    companionWalks: 22,
    activityTitle: "Heritage Art Walk & Chai Discussion",
    venueName: "Jawahar Kala Kendra (Public Galleries & Cafe)",
    venueArea: "JLN Marg, Jaipur",
    dateLabel: "Dec 2, 2026",
    timeRange: "4:00 PM \u2013 6:30 PM",
    durationHours: 2.5,
    escrowAmount: 1450,
    status: "upcoming"
  },
  {
    id: "STH-JP-8904",
    companionId: "vikram-p",
    companionName: "Vikram P.",
    companionRole: "Book Club & High-Tea Dialogue",
    companionAvatar: "/assets/images/vikram_jaipur_portrait.jpg",
    companionRating: 4.9,
    companionWalks: 29,
    activityTitle: "Book Club & High-Tea Dialogue",
    venueName: "Caff\xE9 Palladio, Jaipur",
    venueArea: "Santha Bagh, C-Scheme",
    dateLabel: "Dec 6, 2026",
    timeRange: "5:15 PM \u2013 7:15 PM",
    durationHours: 2,
    escrowAmount: 1200,
    status: "upcoming"
  },
  {
    id: "STH-JP-8821",
    companionId: "aanya-s",
    companionName: "Aanya S.",
    companionRole: "Platonic Coffee & Walk",
    companionAvatar: "/assets/images/aanya_jaipur_portrait.jpg",
    companionRating: 4.96,
    companionWalks: 42,
    activityTitle: "Platonic Coffee & Walk",
    venueName: "The Stepwell Cafe",
    venueArea: "Amer, Jaipur",
    dateLabel: "Nov 18, 2026",
    timeRange: "3:00 PM \u2013 5:00 PM",
    durationHours: 2,
    escrowAmount: 1877,
    status: "past",
    reviewed: false
  }
];
var INITIAL_CHAT_MESSAGES = [
  {
    id: "m-sys-1",
    sender: "system",
    systemTitle: "System Auto-Verification",
    text: "Both devices successfully registered inside The Stepwell Cafe geo-polygon boundary. Checkpoint 1 verified.",
    time: "3:28 PM"
  },
  {
    id: "m-comp-1",
    sender: "companion",
    text: "Namaste Aarav! I have reached the venue early. I am seated in the open courtyard on Table 4, next to the frangipani tree.",
    time: "3:29 PM"
  },
  {
    id: "m-user-1",
    sender: "user",
    text: "Just parked outside the gateway. Walking into the courtyard right now!",
    time: "3:31 PM",
    status: "read"
  },
  {
    id: "m-comp-2",
    sender: "companion",
    text: "Here is the visual view from Table 4 for quick recognition!",
    time: "3:32 PM",
    landmarkImage: STEPWELL_LANDMARK_URL,
    landmarkLabel: "Landmark Table 4"
  },
  {
    id: "m-sys-2",
    sender: "system",
    systemTitle: "Automated Midpoint Safety Ping",
    text: "Safety check ping acknowledged by Aarav and Aanya. Everything progressing smoothly under platonic code.",
    time: "4:30 PM"
  }
];
var INITIAL_INCOMING_REQUEST = {
  id: "REQ-JP-904",
  clientName: "Vikram P.",
  clientAvatar: "/assets/images/vikram_jaipur_portrait.jpg",
  verificationNote: "Govt ID & DigiLocker Verified",
  escrowAmount: 2550,
  activityTitle: "City Palace Art & Architecture Walk",
  dateTimeLabel: "Saturday, Dec 6 \u2022 10:00 AM \u2013 1:00 PM",
  durationLabel: "(3 Hours)",
  venueName: "Cafe Palladio Courtyard (Pre-Approved Public Zone)",
  clientNote: "\u201CLooking forward to learning about the Sheesh Mahal mirror geometry and Rajput fresco techniques! Non-commercial study interest.\u201D",
  status: "pending"
};
var SUPPORT_FAQS = [
  {
    q: "Is Sathi a dating, hookup, or matrimony app? (Kya ye dating site hai?)",
    a: "Bilkul nahi. Sathi lets you book a verified Boyfriend or Girlfriend style social companion purely for platonic everyday hangouts \u2014 like caf\xE9 coffee, movies, mall shopping, gaming arcades, or wedding plus-one accompaniment in 100% public places. Zero romance, zero marriage proposals, zero private meetings."
  },
  {
    q: "What all social hangouts can I book on Sathi?",
    a: "Choose across 10+ practical everyday services: Coffee & Chai Talks, Movies & Standup Shows, Mall Shopping & Bazaar Guidance, Wedding & Party Plus-One, City Heritage & Food Walks, Art Galleries & Bookstores, Live Concerts, Board Games & Arcades, Startup Coffee Brainstorming, and Senior Walk Escorts."
  },
  {
    q: "Can I check companion coverage by Indian PIN code across Tier-2 cities?",
    a: "Yes! Use our 6-digit Indian PIN Code Finder on the Home page to check live coverage across 6 metro hubs (Jaipur, Delhi NCR, Bengaluru, Mumbai, Pune, Ahmedabad) plus pre-launch regional matching for Hyderabad, Chennai, Kolkata, Chandigarh, Surat, Indore, Goa, Kochi, and Lucknow."
  },
  {
    q: "How do escrow refunds work if a meetup is cancelled?",
    a: "Booking funds are held safely inside Sathi and refunded 100% to your original payment method within 3\u20135 business days if cancelled 4+ hours before the scheduled meetup."
  },
  {
    q: "Is my phone number or personal address shared with anyone?",
    a: "Never. Both your phone number and home address remain private. Chat happens inside Sathi with automatic phone/handle masking, and only public caf\xE9s or malls are selectable as venues."
  },
  {
    q: "How do I complete DigiLocker KYC verification?",
    a: "Open Operations Hub \u2192 Safety & Verification and link your Aadhaar via DigiLocker or complete the 5-second facial liveness scan. Your verified badge updates immediately."
  },
  {
    q: "What happens if someone crosses platonic boundaries?",
    a: "Use the Discreet Safety Check or SOS button in the Live Meetup Hub, or submit a boundary ticket. We enforce a zero-tolerance policy and permanently ban offenders."
  },
  {
    q: "Is SathiSarthi a Rent a Girlfriend, Rent a Boyfriend & Hire a Friend app like Japanese rental services?",
    a: "Yes \u2014 SathiSarthi is India\u2019s 18+ verified rent a girlfriend, rent a boyfriend, hire a friend, and LGBTQ+ Safe Circle website & web app. Similar to structured Japanese rental companion agencies, all bookings happen online in public caf\xE9s, malls, cinemas, and events with DigiLocker KYC and escrow protection."
  },
  {
    q: "How is SathiSarthi different from the Kanojo, Okarishimasu (Rent-a-Girlfriend) anime & manga?",
    a: "Kanojo, Okarishimasu (Rent-a-Girlfriend) is a fictional manga & anime series by Reiji Miyajima (Seasons 1\u20134, featuring Chizuru Mizuhara / Ichinose, Kazuya, Ruka Sarashina, Mami Nanami, and Sumi Sakurasawa). For anime episodes or manga chapters use licensed streaming platforms; SathiSarthi is a real-world, strictly platonic social companion booking service in India."
  },
  {
    q: "Are Rent a Girlfriend & Rent a Boyfriend meetups PG-safe (no adult or uncensored services)?",
    a: "Yes, 100%. SathiSarthi enforces strict zero-nudity, zero-adult, zero-romantic boundaries across every chat and meetup. All hangouts occur only in bustling public venues with masked phone numbers and GPS check-in safety."
  }
];

// src/data/venuesData.ts
var CURATED_SAFE_VENUES = [
  {
    id: "ven-jpr-palladio",
    name: "Caff\xE9 Palladio Courtyard",
    area: "Narayan Singh Circle \xB7 C-Scheme",
    city: "Jaipur",
    category: "Cafes & Bookstores",
    activityMatch: "Cafe Chats",
    safetyHighlights: "Open-air courtyard seating, uniformed entrance security, bright lighting.",
    crowdLevel: "High Footfall",
    bestHours: "10:00 AM \u2013 09:00 PM",
    metroOrLandmark: "Opposite Narain Niwas Gate"
  },
  {
    id: "ven-jpr-jkk",
    name: "Jawahar Kala Kendra Caf\xE9 & Theatre",
    area: "JLN Marg",
    city: "Jaipur",
    category: "Cinemas & Theatre",
    activityMatch: "Movie & Theatre",
    safetyHighlights: "Government cultural complex with security desk and open courtyard crowds.",
    crowdLevel: "CCTV + Security",
    bestHours: "09:30 AM \u2013 08:30 PM",
    metroOrLandmark: "Near Birla Mandir / JLN Marg"
  },
  {
    id: "ven-jpr-johari",
    name: "Johari & Bapu Bazaar Craft Walk",
    area: "Walled City Arcade",
    city: "Jaipur",
    category: "Malls & Bazaars",
    activityMatch: "Bazaar Sourcing",
    safetyHighlights: "Busy heritage shopping stretch with continuous footfall and police chowki nearby.",
    crowdLevel: "High Footfall",
    bestHours: "10:30 AM \u2013 07:00 PM",
    metroOrLandmark: "Badi Chaupar Metro Station (3 min walk)"
  },
  {
    id: "ven-jpr-rambagh",
    name: "Rambagh & Civil Lines Banquet Lawns",
    area: "Bhawani Singh Road",
    city: "Jaipur",
    category: "Wedding & Event Hubs",
    activityMatch: "Wedding Plus-One",
    safetyHighlights: "Reception lobby check-in, valet perimeter security, family-friendly event zones.",
    crowdLevel: "CCTV + Security",
    bestHours: "12:00 PM \u2013 10:30 PM",
    metroOrLandmark: "Rambagh Circle"
  },
  {
    id: "ven-del-khan",
    name: "Khan Market Reading & Coffee Terraces",
    area: "Middle Lane \xB7 New Delhi",
    city: "Delhi NCR",
    category: "Cafes & Bookstores",
    activityMatch: "Cafe Chats",
    safetyHighlights: "High-visibility central Delhi market with active security patrols & metro exit.",
    crowdLevel: "High Footfall",
    bestHours: "09:30 AM \u2013 09:30 PM",
    metroOrLandmark: "Khan Market Metro (Violet Line)"
  },
  {
    id: "ven-del-ihc",
    name: "India Habitat Centre & Triveni Terrace",
    area: "Lodhi Road \xB7 Mandi House",
    city: "Delhi NCR",
    category: "Cinemas & Theatre",
    activityMatch: "Movie & Theatre",
    safetyHighlights: "Gated public cultural hub with guarded entry gates and auditorium lobby.",
    crowdLevel: "CCTV + Security",
    bestHours: "10:00 AM \u2013 09:00 PM",
    metroOrLandmark: "JLN Stadium / Mandi House Metro"
  },
  {
    id: "ven-del-select",
    name: "Select Citywalk Promenade",
    area: "Saket District Centre",
    city: "Delhi NCR",
    category: "Malls & Bazaars",
    activityMatch: "Bazaar Sourcing",
    safetyHighlights: "Mall-wide CCTV, well-lit plaza, food court, and IMAX cinema lobby.",
    crowdLevel: "CCTV + Security",
    bestHours: "11:00 AM \u2013 10:00 PM",
    metroOrLandmark: "Malviya Nagar Metro Station"
  },
  {
    id: "ven-blr-blossoms",
    name: "Church Street & Blossoms Book Walk",
    area: "MG Road Precinct",
    city: "Bengaluru",
    category: "Cafes & Bookstores",
    activityMatch: "Cafe Chats",
    safetyHighlights: "Pedestrian-friendly avenue lined with caf\xE9s, bookstores, and metro patrols.",
    crowdLevel: "High Footfall",
    bestHours: "09:00 AM \u2013 09:00 PM",
    metroOrLandmark: "MG Road Purple Line Exit"
  },
  {
    id: "ven-blr-map",
    name: "MAP Art Museum & Cubbon Edge",
    area: "Kasturba Road",
    city: "Bengaluru",
    category: "Cinemas & Theatre",
    activityMatch: "Art Galleries",
    safetyHighlights: "Ticketed gallery entrance with security screening and rooftop courtyard caf\xE9.",
    crowdLevel: "CCTV + Security",
    bestHours: "10:00 AM \u2013 07:30 PM",
    metroOrLandmark: "Cubbon Park Metro Station"
  },
  {
    id: "ven-blr-indiranagar",
    name: "Indiranagar 100ft Road Walk & Boutiques",
    area: "HAL 2nd Stage",
    city: "Bengaluru",
    category: "Malls & Bazaars",
    activityMatch: "Bazaar Sourcing",
    safetyHighlights: "Bright main-road coffee roasters, design studios, and evening pedestrian flow.",
    crowdLevel: "Moderate & Bright",
    bestHours: "10:00 AM \u2013 09:30 PM",
    metroOrLandmark: "Indiranagar Metro Station"
  },
  {
    id: "ven-mum-kalaghoda",
    name: "Kala Ghoda Caf\xE9 & Jehangir Precinct",
    area: "Fort Heritage District",
    city: "Mumbai",
    category: "Cafes & Bookstores",
    activityMatch: "Cafe Chats",
    safetyHighlights: "Busy South Mumbai arts district with museum guards and open sidewalk seating.",
    crowdLevel: "High Footfall",
    bestHours: "09:00 AM \u2013 09:30 PM",
    metroOrLandmark: "Churchgate / CSMT Station"
  },
  {
    id: "ven-mum-prithvi",
    name: "Prithvi Theatre Courtyard & Juhu Hub",
    area: "Janki Kutir \xB7 Juhu",
    city: "Mumbai",
    category: "Cinemas & Theatre",
    activityMatch: "Movie & Theatre",
    safetyHighlights: "Beloved open theatre courtyard with Irish coffee counter and staffed security gate.",
    crowdLevel: "CCTV + Security",
    bestHours: "11:00 AM \u2013 10:00 PM",
    metroOrLandmark: "Juhu Tara Road / Andheri West"
  },
  {
    id: "ven-mum-phoenix",
    name: "Phoenix Palladium & Lower Parel Plaza",
    area: "Senapati Bapat Marg",
    city: "Mumbai",
    category: "Wedding & Event Hubs",
    activityMatch: "Wedding Plus-One",
    safetyHighlights: "Premier public courtyard and formal dining precinct with full concierge desk.",
    crowdLevel: "CCTV + Security",
    bestHours: "11:00 AM \u2013 10:30 PM",
    metroOrLandmark: "Lower Parel Station"
  },
  {
    id: "ven-pun-kp",
    name: "Koregaon Park Lane 7 Book Caf\xE9s",
    area: "Koregaon Park",
    city: "Pune",
    category: "Cafes & Bookstores",
    activityMatch: "Cafe Chats",
    safetyHighlights: "Tree-lined public caf\xE9 street popular with students, readers, and founders.",
    crowdLevel: "Moderate & Bright",
    bestHours: "09:00 AM \u2013 09:30 PM",
    metroOrLandmark: "Bund Garden / Ruby Hall Metro"
  },
  {
    id: "ven-pun-pavillion",
    name: "The Pavillion & FC Road Arcade",
    area: "Senapati Bapat Road",
    city: "Pune",
    category: "Malls & Bazaars",
    activityMatch: "Bazaar Sourcing",
    safetyHighlights: "Well-lit shopping mall & student book stretch with security checkpoints.",
    crowdLevel: "CCTV + Security",
    bestHours: "11:00 AM \u2013 09:30 PM",
    metroOrLandmark: "Deccan Gymkhana Metro"
  },
  {
    id: "ven-ahm-cept",
    name: "CEPT Campus Walkway & Navrangpura Caf\xE9s",
    area: "University Area",
    city: "Ahmedabad",
    category: "Cafes & Bookstores",
    activityMatch: "Heritage Walks",
    safetyHighlights: "Visible university plaza, architecture exhibitions, and guarded campus access.",
    crowdLevel: "Moderate & Bright",
    bestHours: "09:00 AM \u2013 08:00 PM",
    metroOrLandmark: "Gujarat University Metro"
  },
  {
    id: "ven-ahm-sabarmati",
    name: "Sabarmati Riverfront Flower & Heritage Park",
    area: "Riverfront West",
    city: "Ahmedabad",
    category: "Cinemas & Theatre",
    activityMatch: "Heritage Walks",
    safetyHighlights: "Ticketed public promenade with Riverfront Security Force patrols & wide lighting.",
    crowdLevel: "CCTV + Security",
    bestHours: "08:00 AM \u2013 09:00 PM",
    metroOrLandmark: "Paldi / Old High Court Metro"
  }
];
function getPublicVenuesForCity(city) {
  const matched = CURATED_SAFE_VENUES.filter((v) => v.city === city);
  if (matched.length > 0) {
    return matched.map((v, idx) => {
      const templateVenue = JAIPUR_VENUES[idx % JAIPUR_VENUES.length];
      return {
        id: v.id,
        name: v.name,
        area: v.area,
        city: v.city,
        description: `${v.safetyHighlights} (${v.crowdLevel} \xB7 ${v.bestHours})`,
        image: templateVenue.image,
        imageAlt: `${v.name} public meetup spot in ${v.city}`,
        safetyNote: `${v.metroOrLandmark} \xB7 ${v.crowdLevel}`,
        coordinates: templateVenue.coordinates
      };
    });
  }
  const cityMeta = ALL_INDIAN_CITIES.find((c) => c.id === city);
  if (!cityMeta) return JAIPUR_VENUES;
  const primaryArea = cityMeta.neighborhoods[0]?.label || cityMeta.transitHub;
  return [
    {
      id: `ven-${cityMeta.id.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-central`,
      name: `${cityMeta.id} Central Book Cafe & Cultural Plaza`,
      area: primaryArea,
      city: cityMeta.id,
      description: `Open-seating public coffee house & book corner near ${cityMeta.transitHub}. High footfall and daylight visibility.`,
      image: JAIPUR_VENUES[0].image,
      imageAlt: `Public cafe courtyard meetup spot in ${cityMeta.id}`,
      safetyNote: `Public CCTV zone near ${cityMeta.transitHub}`,
      coordinates: `${cityMeta.lat.toFixed(4)}\xB0 N, ${cityMeta.lng.toFixed(4)}\xB0 E`
    },
    {
      id: `ven-${cityMeta.id.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-mall`,
      name: `${cityMeta.id} Civic Promenade & Exhibition Atrium`,
      area: cityMeta.neighborhoods[1]?.label || cityMeta.state,
      city: cityMeta.id,
      description: `Verified high-footfall public mall, cinema & open promenade suitable for movies, coffee chats & walks.`,
      image: JAIPUR_VENUES[2].image,
      imageAlt: `Public exhibition and cinema promenade in ${cityMeta.id}`,
      safetyNote: `24x7 venue security \xB7 ${cityMeta.state}`,
      coordinates: `${(cityMeta.lat + 4e-3).toFixed(4)}\xB0 N, ${(cityMeta.lng + 4e-3).toFixed(4)}\xB0 E`
    }
  ];
}

// src/domain/marketplaceRules.ts
function calculateBookingQuote(hourlyRate, durationHours, platformFeeInr = 150, gstPercent = 18) {
  const safeRate = Math.round(Number(hourlyRate));
  const safeHours = Number(durationHours);
  if (!Number.isFinite(safeRate) || safeRate < 500 || safeRate > 5e3) {
    throw new Error("Hourly rate must be between \u20B9500 and \u20B95,000.");
  }
  if (!Number.isFinite(safeHours) || safeHours < 1 || safeHours > 12) {
    throw new Error("Booking duration must be between 1 and 12 hours.");
  }
  const baseFee = Math.round(safeRate * safeHours);
  const platformFee = Math.max(0, Math.round(Number(platformFeeInr) || 0));
  const safeGstPct = Math.max(0, Math.min(28, Number(gstPercent) || 0));
  const gstFee = Math.round(platformFee * (safeGstPct / 100));
  const totalEscrow = baseFee + platformFee + gstFee;
  return {
    hourlyRate: safeRate,
    durationHours: safeHours,
    baseFee,
    platformFee,
    gstFee,
    totalEscrow,
    currency: "INR"
  };
}
function slugifyCompanion(name, city) {
  const raw = `${name}-${city}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return raw || `companion-${Date.now()}`;
}
function canTransitionBookingStatus(current, next, actorRole) {
  if (current === next) return false;
  const transitions = {
    requested: ["upcoming", "declined", "cancelled"],
    upcoming: ["live", "cancelled", "past"],
    live: ["past", "cancelled"],
    past: [],
    cancelled: [],
    declined: []
  };
  if (!transitions[current]?.includes(next)) {
    return false;
  }
  if (next === "declined") {
    return actorRole === "companion" || actorRole === "admin";
  }
  if (next === "live") {
    return actorRole === "customer" || actorRole === "companion" || actorRole === "admin";
  }
  return true;
}
function hasBookingOverlap(existingBookings, candidate) {
  const activeStatuses = /* @__PURE__ */ new Set(["requested", "upcoming", "live"]);
  const normDate = candidate.dateLabel.trim().toLowerCase();
  const normTime = candidate.startTime.trim().toLowerCase();
  return existingBookings.some((b) => {
    if (b.companionId !== candidate.companionId) return false;
    if (!activeStatuses.has(b.status)) return false;
    return b.dateLabel.trim().toLowerCase() === normDate && b.timeRange.trim().toLowerCase().startsWith(normTime);
  });
}
function moderateMessageContent(text) {
  const cleaned = text.trim();
  if (!cleaned) {
    return { allowed: false, reason: "Message cannot be empty." };
  }
  if (cleaned.length > 600) {
    return { allowed: false, reason: "Message exceeds 600 character limit." };
  }
  const phonePattern = /(\+91[\s-]?)?[6-9]\d{9}|\d{5}\s?\d{5}/;
  const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/i;
  const offPlatformPattern = /\b(whatsapp|telegram|signal|snapchat|cash|paytm me directly|gpay me directly|hotel room|oyo|my place|private flat|bedroom|massage)\b/i;
  if (phonePattern.test(cleaned) || emailPattern.test(cleaned)) {
    return {
      allowed: false,
      reason: "Safety Moderation Guard: Phone numbers and private email addresses are masked in chat."
    };
  }
  if (offPlatformPattern.test(cleaned)) {
    return {
      allowed: false,
      reason: "Safety Moderation Guard: Off-app handles, direct cash requests, and private locations violate Sathi Platonic Code."
    };
  }
  return { allowed: true };
}

// src/utils/marketplaceConfig.ts
var DEFAULT_PAYMENT_CONFIG = {
  upiEnabled: true,
  qrEnabled: true,
  cardEnabled: true,
  netbankingEnabled: true,
  bankTransferEnabled: false,
  payAtVenueEnabled: false,
  planPaymentsEnabled: true,
  upiMerchantId: "",
  upiMerchantName: "SathiSarthi Platform Operator",
  qrImageUrl: "",
  qrCaption: "Scan with Google Pay, PhonePe, Paytm, or BHIM UPI (when configured)",
  bankAccountDetails: "",
  paymentInstructions: "Verify the displayed payee name before authorizing. In test/sandbox mode no real funds are debited; manual UPI submissions remain pending independent administrator verification.",
  escrowBannerText: "Booking totals are calculated server-side in INR. Companion payouts settle after session completion and verification per platform policy.",
  platformFeeInr: 150,
  gstPercent: 18,
  minBookingHours: 2,
  requirePaymentProofRef: false
};
var DEFAULT_NOTIFICATION_RULES = [
  {
    type: "booking_confirmed",
    label: "Booking Confirmed & Escrow Locked",
    description: "Sent when a user authorizes a platonic meetup booking.",
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: "important",
    titleTemplate: "Booking {{bookingId}} Confirmed",
    bodyTemplate: "Namaste {{userName}}, your platonic meetup with {{companionName}} at {{venueName}} ({{dateLabel}} {{startTime}}) is confirmed for \u20B9{{amount}}."
  },
  {
    type: "booking_cancelled",
    label: "Booking Cancelled & Refund Initiated",
    description: "Sent when a scheduled booking is cancelled cleanly.",
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: "normal",
    titleTemplate: "Booking {{bookingId}} Cancelled",
    bodyTemplate: "Booking {{bookingId}} has been cancelled. Escrow refund of \u20B9{{amount}} has been initiated to your original payment mode."
  },
  {
    type: "meetup_live_checkin",
    label: "Meetup Check-In & Departure Verified",
    description: "Sent on live geofence check-in or mutual departure completion.",
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: "important",
    titleTemplate: "Meetup Departure Verified ({{bookingId}})",
    bodyTemplate: "Your public-venue departure with {{companionName}} is verified. Share your post-meetup rating inside Sathi."
  },
  {
    type: "sos_safety_alert",
    label: "SOS & Trust Desk Escalation",
    description: "Urgent safety escalation or grievance ticket status update.",
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: "urgent",
    titleTemplate: "Sathi Safety & Trust Update ({{refId}})",
    bodyTemplate: "Trust Desk update for {{userName}}: {{detail}}. Emergency line +91 (080) 4122-7788 remains active 24/7."
  },
  {
    type: "payment_qr_update",
    label: "Payment & Escrow Notice",
    description: "Sent when admin updates payment options or sends billing alerts.",
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: "normal",
    titleTemplate: "Payment & UPI QR Updated",
    bodyTemplate: "Verified UPI merchant {{merchantId}} and checkout options are active for {{city}} bookings."
  },
  {
    type: "plan_upgraded",
    label: "Membership Package Updated",
    description: "Sent when a user activates or switches membership plan.",
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: "normal",
    titleTemplate: "Membership Active: {{planName}}",
    bodyTemplate: "Welcome to {{planName}}! Your monthly verified enquiry quota is now {{enquiriesTotal}}."
  },
  {
    type: "companion_moderation",
    label: "Companion Profile Review Decision",
    description: "Sent to companion applicant when admin approves, requests changes, or pauses listing.",
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: "important",
    titleTemplate: "Profile Status Updated: {{statusLabel}}",
    bodyTemplate: 'Namaste {{userName}}, your companion profile "{{companionName}}" status is now {{statusLabel}}. Note: {{reason}}'
  },
  {
    type: "admin_broadcast",
    label: "Admin Custom Broadcast",
    description: "Manual announcements, curated events, or city updates pushed from Admin.",
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: "important",
    titleTemplate: "{{title}}",
    bodyTemplate: "{{body}}"
  }
];
var DEFAULT_NOTIFICATION_CONFIG = {
  whatsappEnabled: true,
  whatsappProvider: "click_to_whatsapp",
  whatsappBusinessNumber: "",
  whatsappWebhookUrl: "",
  whatsappWebhookAuth: "",
  whatsappDefaultCountryCode: "+91",
  rules: DEFAULT_NOTIFICATION_RULES
};
var DEFAULT_MAP_CONFIG = {
  enabled: true,
  provider: "carto_voyager",
  darkProvider: "carto_dark_matter",
  autoMatchTheme: true,
  defaultZoom: 13,
  minZoom: 4,
  maxZoom: 19,
  privacyRadiusMeters: 550,
  showCompanionsLayer: true,
  showSafeVenuesLayer: true,
  showGeofenceRings: true,
  showDistanceEstimator: true,
  enableUserLocation: true,
  enableExternalDirections: true,
  allowUserLayerSwitch: true,
  googleMapsApiKey: "",
  googleMapsMapId: "",
  mapboxAccessToken: "",
  mapboxStyle: "mapbox/streets-v12",
  maptilerApiKey: "",
  maptilerStyle: "streets-v2",
  stadiaApiKey: "",
  customTileUrlTemplate: "",
  customDarkTileUrlTemplate: "",
  customAttribution: "",
  privacyBannerText: "Coarse neighborhood zones & verified public venues only \u2014 private residential addresses are never exposed."
};
function sanitizePublicMapConfig(config) {
  return {
    ...DEFAULT_MAP_CONFIG,
    ...config,
    // Expose only the key/token needed by the active client map engine
    googleMapsApiKey: config.provider === "google_maps" ? config.googleMapsApiKey : "",
    mapboxAccessToken: config.provider === "mapbox" ? config.mapboxAccessToken : "",
    maptilerApiKey: config.provider === "maptiler" ? config.maptilerApiKey : "",
    stadiaApiKey: config.provider === "stadia_maps" ? config.stadiaApiKey : ""
  };
}
function safeHttpOrRelativeUrl(rawUrl, allowSafeImageData = false) {
  const val = String(rawUrl || "").trim();
  if (!val) return "";
  if (val.startsWith("/") && !val.startsWith("//")) {
    return val;
  }
  if (allowSafeImageData && /^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=]+$/i.test(val)) {
    return val;
  }
  try {
    const parsed = new URL(val);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}
function renderNotificationTemplate(template, vars) {
  return String(template || "").replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_m, key) => {
    const val = vars[key];
    return val !== void 0 && val !== null ? String(val) : "";
  });
}
function normalizeDigitsForWhatsApp(phone, defaultCountryCode = "+91") {
  const raw = String(phone || "").trim();
  if (!raw) return "";
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    const cc = defaultCountryCode.replace(/\D/g, "") || "91";
    return `${cc}${digits}`;
  }
  return digits;
}
function buildWhatsAppShareUrl(phone, text, defaultCountryCode = "+91") {
  const digits = normalizeDigitsForWhatsApp(phone, defaultCountryCode);
  const encodedText = encodeURIComponent(text);
  if (digits) {
    return `https://wa.me/${digits}?text=${encodedText}`;
  }
  return `https://wa.me/?text=${encodedText}`;
}

// server/db.ts
import crypto from "node:crypto";
import fs2 from "node:fs";
import { createRequire } from "node:module";
import path2 from "node:path";
var require2 = createRequire(import.meta.url);
var sqliteInstance = null;
var sqliteUnavailableReason = null;
function isProductionRuntime() {
  return process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
}
function getSqliteDb() {
  if (isProductionRuntime()) {
    sqliteUnavailableReason = "Local SQLite disabled in production/Vercel runtime. Configure Supabase PostgreSQL.";
    return null;
  }
  if (sqliteInstance) return sqliteInstance;
  if (sqliteUnavailableReason) return null;
  try {
    const sqliteBuiltin = ["node", "sqlite"].join(":");
    const sqliteMod = require2(sqliteBuiltin);
    const explicitPath = process.env.SATHI_SQLITE_PATH?.trim();
    const targetPath = explicitPath || path2.join(path2.resolve(process.cwd(), "data"), "sathi.db");
    const targetDir = path2.dirname(targetPath);
    if (explicitPath !== ":memory:" && !fs2.existsSync(targetDir)) {
      fs2.mkdirSync(targetDir, { recursive: true });
    }
    const instance = new sqliteMod.DatabaseSync(targetPath);
    initSqliteSchema(instance);
    sqliteInstance = instance;
    return sqliteInstance;
  } catch (err) {
    sqliteUnavailableReason = err instanceof Error ? err.message : "node:sqlite unavailable on this runtime";
    return null;
  }
}
function isSqliteAvailable() {
  if (isProductionRuntime()) return false;
  return Boolean(getSqliteDb());
}
function requireSqliteDb() {
  const instance = getSqliteDb();
  if (!instance) {
    throw new Error(
      "Database not configured for serverless runtime. Set SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) in Vercel Environment Variables."
    );
  }
  return instance;
}
var db = new Proxy({}, {
  get(_target, prop) {
    const instance = requireSqliteDb();
    const val = instance[prop];
    return typeof val === "function" ? val.bind(instance) : val;
  }
});
function initSqliteSchema(instance) {
  instance.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    auth_user_id TEXT UNIQUE,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'companion', 'moderator', 'admin')),
    display_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    city TEXT NOT NULL DEFAULT 'Jaipur',
    kyc_status TEXT NOT NULL DEFAULT 'Pending',
    liveness_completed INTEGER NOT NULL DEFAULT 0,
    age_confirmed INTEGER NOT NULL DEFAULT 1,
    platonic_consent INTEGER NOT NULL DEFAULT 1,
    active_plan_key TEXT NOT NULL DEFAULT 'customer-plus',
    enquiries_remaining INTEGER NOT NULL DEFAULT 4,
    enquiries_total INTEGER NOT NULL DEFAULT 10,
    is_deleted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    role TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS admin_credentials (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    email TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    claimed_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS companions (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    owner_user_id TEXT,
    status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('draft', 'pending_review', 'approved', 'changes_requested', 'suspended')),
    is_demo INTEGER NOT NULL DEFAULT 1,
    is_sponsored INTEGER NOT NULL DEFAULT 0,
    accepting_bookings INTEGER NOT NULL DEFAULT 1,
    name TEXT NOT NULL,
    age INTEGER NOT NULL CHECK (age >= 18),
    tagline TEXT NOT NULL,
    city TEXT NOT NULL,
    neighborhood TEXT NOT NULL,
    neighborhood_key TEXT NOT NULL,
    rating REAL NOT NULL DEFAULT 5.0,
    review_count INTEGER NOT NULL DEFAULT 0,
    hourly_rate INTEGER NOT NULL CHECK (hourly_rate >= 500 AND hourly_rate <= 5000),
    min_hours INTEGER NOT NULL DEFAULT 2,
    vetting_tier INTEGER NOT NULL DEFAULT 3,
    verification_label TEXT NOT NULL,
    languages_json TEXT NOT NULL,
    bio TEXT NOT NULL,
    extended_bio TEXT NOT NULL,
    interests_json TEXT NOT NULL,
    activities_json TEXT NOT NULL,
    activity_categories_json TEXT NOT NULL,
    preferred_venues_json TEXT NOT NULL,
    avatar TEXT NOT NULL,
    avatar_alt TEXT NOT NULL,
    available_today INTEGER NOT NULL DEFAULT 1,
    weekend_only INTEGER NOT NULL DEFAULT 0,
    member_since TEXT NOT NULL,
    completion_rate TEXT NOT NULL,
    avg_response TEXT NOT NULL,
    public_spots_json TEXT NOT NULL,
    permitted_activities_json TEXT NOT NULL,
    availability_matrix_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_companions_status_city ON companions(status, city);

  CREATE TABLE IF NOT EXISTS saved_profiles (
    user_id TEXT NOT NULL,
    companion_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (user_id, companion_id)
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL,
    companion_id TEXT NOT NULL,
    companion_name TEXT NOT NULL,
    companion_role TEXT NOT NULL,
    companion_avatar TEXT NOT NULL,
    companion_rating REAL NOT NULL,
    companion_walks INTEGER NOT NULL,
    activity_title TEXT NOT NULL,
    venue_name TEXT NOT NULL,
    venue_area TEXT NOT NULL,
    date_label TEXT NOT NULL,
    time_range TEXT NOT NULL,
    duration_hours REAL NOT NULL,
    base_fee INTEGER NOT NULL,
    platform_fee INTEGER NOT NULL,
    gst_fee INTEGER NOT NULL,
    escrow_amount INTEGER NOT NULL,
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'authorized_test',
    status TEXT NOT NULL CHECK (status IN ('requested', 'live', 'upcoming', 'past', 'cancelled', 'declined')),
    remaining_minutes INTEGER,
    coordinates TEXT,
    reviewed INTEGER NOT NULL DEFAULT 0,
    idempotency_key TEXT UNIQUE,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_bookings_customer ON bookings(customer_id, status);
  CREATE INDEX IF NOT EXISTS idx_bookings_companion ON bookings(companion_id, status);

  CREATE TABLE IF NOT EXISTS booking_events (
    id TEXT PRIMARY KEY,
    booking_id TEXT NOT NULL,
    actor_user_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    note TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    booking_id TEXT NOT NULL,
    sender_user_id TEXT,
    sender TEXT NOT NULL CHECK (sender IN ('companion', 'user', 'system')),
    text TEXT NOT NULL,
    time_label TEXT NOT NULL,
    status TEXT,
    landmark_image TEXT,
    landmark_label TEXT,
    system_title TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    booking_id TEXT UNIQUE NOT NULL,
    companion_id TEXT NOT NULL,
    author_user_id TEXT NOT NULL,
    author_name TEXT NOT NULL,
    initials TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    tags_json TEXT NOT NULL,
    comment TEXT NOT NULL,
    activity_title TEXT NOT NULL,
    duration_label TEXT NOT NULL,
    boundary_flagged INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS incoming_requests (
    id TEXT PRIMARY KEY,
    client_name TEXT NOT NULL,
    client_avatar TEXT NOT NULL,
    verification_note TEXT NOT NULL,
    escrow_amount INTEGER NOT NULL,
    activity_title TEXT NOT NULL,
    date_time_label TEXT NOT NULL,
    duration_label TEXT NOT NULL,
    venue_name TEXT NOT NULL,
    client_note TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'reschedule_sent'))
  );

  CREATE TABLE IF NOT EXISTS subscription_plans (
    key TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    audience TEXT NOT NULL CHECK (audience IN ('customer', 'companion')),
    monthly_price_inr INTEGER NOT NULL,
    annual_price_inr INTEGER NOT NULL,
    badge TEXT NOT NULL,
    highlighted INTEGER NOT NULL DEFAULT 0,
    enquiries_limit INTEGER NOT NULL,
    features_json TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS support_tickets (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    category TEXT NOT NULL,
    booking_ref TEXT,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS payment_provider_events (
    event_id TEXT PRIMARY KEY,
    provider TEXT NOT NULL,
    event_type TEXT NOT NULL,
    payload_summary TEXT NOT NULL,
    processed_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id TEXT PRIMARY KEY,
    actor_name TEXT NOT NULL,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS platform_settings (
    key TEXT PRIMARY KEY,
    value_json TEXT NOT NULL,
    updated_by TEXT NOT NULL DEFAULT 'system',
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_popups (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL,
    badge_text TEXT NOT NULL DEFAULT 'Update',
    popup_type TEXT NOT NULL DEFAULT 'announcement',
    theme_tone TEXT NOT NULL DEFAULT 'terracotta',
    layout TEXT NOT NULL DEFAULT 'center_modal',
    image_url TEXT NOT NULL DEFAULT '',
    cta_label TEXT NOT NULL DEFAULT 'Explore Now',
    cta_action_type TEXT NOT NULL DEFAULT 'route',
    cta_target TEXT NOT NULL DEFAULT '/companions',
    secondary_cta_label TEXT NOT NULL DEFAULT 'Dismiss',
    target_routes_json TEXT NOT NULL DEFAULT '["all"]',
    target_city TEXT NOT NULL DEFAULT 'All',
    target_audience TEXT NOT NULL DEFAULT 'all',
    trigger_mode TEXT NOT NULL DEFAULT 'immediate',
    delay_seconds INTEGER NOT NULL DEFAULT 0,
    frequency TEXT NOT NULL DEFAULT 'once_per_session',
    dismissible INTEGER NOT NULL DEFAULT 1,
    priority INTEGER NOT NULL DEFAULT 10,
    starts_at TEXT NOT NULL DEFAULT '',
    ends_at TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'normal',
    cta_label TEXT NOT NULL DEFAULT '',
    cta_route TEXT NOT NULL DEFAULT '',
    read INTEGER NOT NULL DEFAULT 0,
    whatsapp_status TEXT NOT NULL DEFAULT 'queued_wa_link',
    whatsapp_link TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_user_notifications_user ON user_notifications(user_id, created_at);

  CREATE TABLE IF NOT EXISTS whatsapp_dispatch_logs (
    id TEXT PRIMARY KEY,
    notification_id TEXT NOT NULL DEFAULT '',
    recipient_phone TEXT NOT NULL,
    recipient_name TEXT NOT NULL DEFAULT '',
    type TEXT NOT NULL,
    message_text TEXT NOT NULL,
    status TEXT NOT NULL,
    provider TEXT NOT NULL,
    detail TEXT NOT NULL DEFAULT '',
    whatsapp_link TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
  `);
  try {
    instance.exec(`ALTER TABLE users ADD COLUMN auth_user_id TEXT UNIQUE`);
  } catch {
  }
  try {
    instance.exec(`ALTER TABLE users ADD COLUMN whatsapp_opt_in INTEGER NOT NULL DEFAULT 1`);
  } catch {
  }
  try {
    instance.exec(`ALTER TABLE users ADD COLUMN whatsapp_number TEXT NOT NULL DEFAULT ''`);
  } catch {
  }
  const alterMigrations = [
    `ALTER TABLE admin_popups ADD COLUMN promo_code TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE admin_popups ADD COLUMN accent_color TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE admin_popups ADD COLUMN max_width TEXT NOT NULL DEFAULT 'md'`,
    `ALTER TABLE admin_popups ADD COLUMN show_backdrop INTEGER NOT NULL DEFAULT 1`,
    `ALTER TABLE subscription_plans ADD COLUMN description TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE subscription_plans ADD COLUMN commission_note TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE subscription_plans ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 100`,
    `ALTER TABLE users ADD COLUMN gender TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN age INTEGER`,
    `ALTER TABLE users ADD COLUMN avatar TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN photos_json TEXT NOT NULL DEFAULT '[]'`,
    `ALTER TABLE users ADD COLUMN address TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN neighborhood TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN pincode TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN bio TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN profession TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN interests_json TEXT NOT NULL DEFAULT '[]'`,
    `ALTER TABLE users ADD COLUMN languages_json TEXT NOT NULL DEFAULT '[]'`,
    `ALTER TABLE users ADD COLUMN looking_for TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN emergency_contact_name TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN emergency_contact_phone TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN legal_name TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN pronouns TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN dob TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN state TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN country TEXT NOT NULL DEFAULT 'India'`,
    `ALTER TABLE users ADD COLUMN restricted_booking INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE users ADD COLUMN moderation_note TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE users ADD COLUMN phone_verified INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE companions ADD COLUMN admin_created INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE companions ADD COLUMN created_by_admin TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE companions ADD COLUMN claim_token_hash TEXT`,
    `ALTER TABLE companions ADD COLUMN claimed_at TEXT`,
    `ALTER TABLE bookings ADD COLUMN plan_key_applied TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE bookings ADD COLUMN rescheduled_from TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE bookings ADD COLUMN cancellation_reason TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE bookings ADD COLUMN cancelled_at TEXT`
  ];
  for (const stmt of alterMigrations) {
    try {
      instance.exec(stmt);
    } catch {
    }
  }
  instance.exec(`
  CREATE TABLE IF NOT EXISTS payment_orders (
    order_id TEXT PRIMARY KEY,
    provider TEXT NOT NULL,
    booking_id TEXT,
    user_id TEXT NOT NULL,
    product_type TEXT NOT NULL DEFAULT 'physical_meetup',
    plan_key TEXT NOT NULL DEFAULT '',
    amount_inr INTEGER NOT NULL,
    currency TEXT NOT NULL DEFAULT 'INR',
    status TEXT NOT NULL,
    provider_order_id TEXT NOT NULL DEFAULT '',
    provider_payment_id TEXT NOT NULL DEFAULT '',
    upi_ref TEXT NOT NULL DEFAULT '',
    receipt_url TEXT NOT NULL DEFAULT '',
    admin_note TEXT NOT NULL DEFAULT '',
    verified_by TEXT NOT NULL DEFAULT '',
    verified_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS refund_records (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL,
    booking_id TEXT,
    user_id TEXT NOT NULL,
    amount_inr INTEGER NOT NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL,
    provider_refund_id TEXT NOT NULL DEFAULT '',
    processed_by TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_reports (
    id TEXT PRIMARY KEY,
    reporter_user_id TEXT NOT NULL,
    target_user_id TEXT,
    target_companion_id TEXT,
    target_message_id TEXT,
    target_type TEXT NOT NULL,
    reason TEXT NOT NULL,
    details TEXT NOT NULL DEFAULT '',
    evidence_url TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'open',
    resolution_note TEXT NOT NULL DEFAULT '',
    reviewed_by TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_blocks (
    id TEXT PRIMARY KEY,
    blocker_user_id TEXT NOT NULL,
    blocked_user_id TEXT NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    UNIQUE (blocker_user_id, blocked_user_id)
  );

  CREATE TABLE IF NOT EXISTS device_tokens (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    platform TEXT NOT NULL,
    device_label TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS account_deletion_requests (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    identifier TEXT NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',
    requested_at TEXT NOT NULL,
    processed_at TEXT
  );
  `);
}
function normalizePhone(raw, defaultCountryCode = "+91") {
  const cleaned = raw.replace(/[\s\-().]/g, "");
  if (!cleaned) return "";
  if (cleaned.startsWith("+")) return cleaned;
  const digits = cleaned.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `${defaultCountryCode}${digits}`;
  }
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+${digits}`;
  }
  if (digits.length >= 8 && digits.length <= 15) {
    return `${defaultCountryCode}${digits}`;
  }
  return cleaned;
}
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPassword(password, storedHash) {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
function seedDatabaseIfEmpty() {
  const userCount = db.prepare("SELECT COUNT(*) AS count FROM users").get();
  if (userCount.count === 0) {
    const now2 = (/* @__PURE__ */ new Date()).toISOString();
    const demoPassHash = hashPassword(crypto.randomBytes(16).toString("hex"));
    const insertUser = db.prepare(`
      INSERT INTO users (
        id, role, display_name, email, phone, password_hash, city,
        kyc_status, liveness_completed, active_plan_key, enquiries_remaining, enquiries_total, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertUser.run(
      "usr-aarav-demo",
      "customer",
      "Aarav S.",
      "aarav.s@example.in",
      "+91 98*** **412",
      demoPassHash,
      "Jaipur",
      "Pending",
      0,
      "customer-plus",
      4,
      10,
      now2
    );
    insertUser.run(
      "usr-aanya-demo",
      "companion",
      "Aanya S.",
      "aanya.s@example.in",
      "+91 98*** **811",
      demoPassHash,
      "Jaipur",
      "Pending",
      0,
      "companion-pro",
      200,
      200,
      now2
    );
    db.prepare(`INSERT OR IGNORE INTO saved_profiles (user_id, companion_id, created_at) VALUES (?, ?, ?)`).run(
      "usr-aarav-demo",
      "aanya-s",
      now2
    );
  }
  const existingCompanionIds = new Set(
    db.prepare("SELECT id FROM companions").all().map((r) => r.id)
  );
  const missingSeeds = INITIAL_COMPANIONS.filter((c) => !existingCompanionIds.has(c.id));
  if (missingSeeds.length > 0) {
    const now2 = (/* @__PURE__ */ new Date()).toISOString();
    const insertComp = db.prepare(`
      INSERT OR IGNORE INTO companions (
        id, slug, owner_user_id, status, is_demo, is_sponsored, accepting_bookings,
        name, age, tagline, city, neighborhood, neighborhood_key, rating, review_count,
        hourly_rate, min_hours, vetting_tier, verification_label, languages_json,
        bio, extended_bio, interests_json, activities_json, activity_categories_json,
        preferred_venues_json, avatar, avatar_alt, available_today, weekend_only,
        member_since, completion_rate, avg_response, public_spots_json,
        permitted_activities_json, availability_matrix_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const c of missingSeeds) {
      insertComp.run(
        c.id,
        c.slug,
        c.id === "aanya-s" ? "usr-aanya-demo" : null,
        "approved",
        1,
        c.id === "pooja-r" ? 1 : 0,
        1,
        c.name,
        c.age,
        c.tagline,
        c.city,
        c.neighborhood,
        c.neighborhoodKey,
        c.rating,
        c.reviewCount,
        c.hourlyRate,
        c.minHours,
        c.vettingTier,
        c.verificationLabel,
        JSON.stringify(c.languages),
        c.bio,
        c.extendedBio,
        JSON.stringify(c.interests),
        JSON.stringify(c.activities),
        JSON.stringify(c.activityCategories),
        JSON.stringify(c.preferredVenues),
        c.avatar,
        c.avatarAlt,
        c.availableToday ? 1 : 0,
        c.weekendOnly ? 1 : 0,
        c.memberSince,
        c.completionRate,
        c.avgResponse,
        JSON.stringify(c.publicSpots),
        JSON.stringify(c.permittedActivities),
        JSON.stringify(c.availabilityMatrix),
        now2
      );
      for (const rev of c.reviews) {
        db.prepare(`
          INSERT OR IGNORE INTO reviews (
            id, booking_id, companion_id, author_user_id, author_name, initials,
            rating, tags_json, comment, activity_title, duration_label, boundary_flagged, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          rev.id,
          `seed-${rev.id}`,
          c.id,
          "usr-seed",
          rev.author,
          rev.initials,
          rev.rating,
          JSON.stringify(["Strictly Platonic"]),
          rev.comment,
          rev.activity,
          rev.duration,
          0,
          rev.date
        );
      }
    }
  }
  const bookingCount = db.prepare("SELECT COUNT(*) AS count FROM bookings").get();
  if (bookingCount.count === 0) {
    const now2 = (/* @__PURE__ */ new Date()).toISOString();
    const insertBk = db.prepare(`
      INSERT INTO bookings (
        id, customer_id, companion_id, companion_name, companion_role, companion_avatar,
        companion_rating, companion_walks, activity_title, venue_name, venue_area,
        date_label, time_range, duration_hours, base_fee, platform_fee, gst_fee,
        escrow_amount, payment_method, payment_status, status, remaining_minutes,
        coordinates, reviewed, idempotency_key, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const b of INITIAL_BOOKINGS) {
      const baseFee = Math.max(0, b.escrowAmount - 177);
      insertBk.run(
        b.id,
        "usr-aarav-demo",
        b.companionId,
        b.companionName,
        b.companionRole,
        b.companionAvatar,
        b.companionRating,
        b.companionWalks,
        b.activityTitle,
        b.venueName,
        b.venueArea,
        b.dateLabel,
        b.timeRange,
        b.durationHours,
        baseFee,
        150,
        27,
        b.escrowAmount,
        "UPI (Sandbox)",
        b.status === "past" ? "settled" : "authorized_test",
        b.status,
        b.remainingMinutes ?? null,
        b.coordinates ?? null,
        b.reviewed ? 1 : 0,
        `seed-${b.id}`,
        now2
      );
    }
  }
  const msgCount = db.prepare("SELECT COUNT(*) AS count FROM messages").get();
  if (msgCount.count === 0) {
    const now2 = (/* @__PURE__ */ new Date()).toISOString();
    const insertMsg = db.prepare(`
      INSERT INTO messages (
        id, booking_id, sender_user_id, sender, text, time_label, status,
        landmark_image, landmark_label, system_title, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const m of INITIAL_CHAT_MESSAGES) {
      insertMsg.run(
        m.id,
        "STH-JP-8842",
        m.sender === "user" ? "usr-aarav-demo" : null,
        m.sender,
        m.text,
        m.time,
        m.status ?? null,
        m.landmarkImage ?? null,
        m.landmarkLabel ?? null,
        m.systemTitle ?? null,
        now2
      );
    }
  }
  const reqCount = db.prepare("SELECT COUNT(*) AS count FROM incoming_requests").get();
  if (reqCount.count === 0) {
    const r = INITIAL_INCOMING_REQUEST;
    db.prepare(`
      INSERT INTO incoming_requests (
        id, client_name, client_avatar, verification_note, escrow_amount,
        activity_title, date_time_label, duration_label, venue_name, client_note, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      r.id,
      r.clientName,
      r.clientAvatar,
      r.verificationNote,
      r.escrowAmount,
      r.activityTitle,
      r.dateTimeLabel,
      r.durationLabel,
      r.venueName,
      r.clientNote,
      r.status
    );
  }
  const planCount = db.prepare("SELECT COUNT(*) AS count FROM subscription_plans").get();
  if (planCount.count === 0) {
    const insertPlan = db.prepare(`
      INSERT INTO subscription_plans (
        key, name, audience, monthly_price_inr, annual_price_inr,
        badge, highlighted, enquiries_limit, features_json, active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of INITIAL_SUBSCRIPTION_PLANS) {
      insertPlan.run(
        p.key,
        p.name,
        p.audience,
        p.monthlyPriceInr,
        p.annualPriceInr,
        p.badge,
        p.highlighted ? 1 : 0,
        p.enquiriesLimit,
        JSON.stringify(p.features),
        p.active ? 1 : 0
      );
    }
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare(
    `INSERT OR IGNORE INTO platform_settings (key, value_json, updated_by, updated_at) VALUES (?, ?, 'system', ?)`
  ).run("payment_config", JSON.stringify(DEFAULT_PAYMENT_CONFIG), now);
  db.prepare(
    `INSERT OR IGNORE INTO platform_settings (key, value_json, updated_by, updated_at) VALUES (?, ?, 'system', ?)`
  ).run("notification_config", JSON.stringify(DEFAULT_NOTIFICATION_CONFIG), now);
  const notifCount = db.prepare("SELECT COUNT(*) AS count FROM user_notifications").get();
  if (notifCount.count === 0) {
    db.prepare(`
      INSERT INTO user_notifications (
        id, user_id, type, title, body, priority, cta_label, cta_route, read, whatsapp_status, whatsapp_link, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'queued_wa_link', ?, ?)
    `).run(
      "ntf-welcome-1",
      "usr-aarav-demo",
      "meetup_live_checkin",
      "Active Meetup Check-In: Aanya S.",
      "The Stepwell Cafe public courtyard geofence is active for booking STH-JP-8842.",
      "important",
      "Open Live Hub",
      "/dashboard",
      "https://wa.me/?text=SathiSarthi%20Active%20Meetup%20Check-In%20STH-JP-8842",
      now
    );
  }
}

// server/payments.ts
import crypto2 from "node:crypto";
var PaymentGatewayAdapter = class {
  get keyId() {
    return (process.env.RAZORPAY_KEY_ID || "").trim();
  }
  get keySecret() {
    return (process.env.RAZORPAY_KEY_SECRET || "").trim();
  }
  get webhookSecret() {
    return (process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();
  }
  isLiveConfigured() {
    return Boolean(this.keyId && this.keySecret);
  }
  isWebhookConfigured() {
    return Boolean(this.webhookSecret);
  }
  async createGatewayOrder(params) {
    const isManualUpi = params.methodLabel.toLowerCase().includes("upi");
    if (isManualUpi && !this.isLiveConfigured()) {
      return {
        provider: "manual_upi",
        orderId: params.internalOrderId,
        providerOrderId: "",
        mode: "sandbox",
        status: "pending_verification",
        disclosure: "Manual UPI reference logged as pending verification. Settlement updates only after independent admin confirmation."
      };
    }
    if (this.isLiveConfigured()) {
      const authHeader = Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64");
      const response = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${authHeader}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          amount: Math.max(100, Math.round(params.amountInr * 100)),
          currency: "INR",
          receipt: params.receipt.slice(0, 40),
          notes: params.notes || {}
        })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.id) {
        throw new Error(
          payload.error?.description || `Razorpay order creation failed (${response.status}).`
        );
      }
      return {
        provider: "razorpay_live",
        orderId: params.internalOrderId,
        providerOrderId: payload.id,
        mode: "live",
        status: "created",
        disclosure: "Live Razorpay order created; awaiting signature verification & webhook capture.",
        razorpayKeyId: this.keyId
      };
    }
    return {
      provider: isManualUpi ? "manual_upi" : "razorpay_sandbox",
      orderId: params.internalOrderId,
      providerOrderId: `order_sandbox_${params.internalOrderId}`,
      mode: "sandbox",
      status: isManualUpi ? "pending_verification" : "authorized_test",
      disclosure: isManualUpi ? "Manual UPI reference submitted for independent admin verification." : "Sandbox / Test-Mode booking authorization recorded. No real money is debited until live Razorpay credentials are configured."
    };
  }
  /**
   * Backwards-compatible wrapper used in booking creation.
   */
  authorizeOrder(params) {
    const isManualUpi = params.methodLabel.toLowerCase().includes("upi");
    if (isManualUpi) {
      return {
        provider: "manual_upi",
        orderId: `ord_${params.bookingId}`,
        providerOrderId: "",
        mode: this.isLiveConfigured() ? "live" : "sandbox",
        status: "pending_verification",
        disclosure: "Manual UPI payment logged as pending verification until confirmed by an administrator."
      };
    }
    if (this.isLiveConfigured()) {
      return {
        provider: "razorpay_live",
        orderId: `ord_${params.bookingId}`,
        providerOrderId: `order_live_${params.bookingId}`,
        mode: "live",
        status: "pending",
        disclosure: "Live Razorpay order pending checkout verification and webhook settlement.",
        razorpayKeyId: this.keyId
      };
    }
    return {
      provider: "razorpay_sandbox",
      orderId: `ord_${params.bookingId}`,
      providerOrderId: `order_sandbox_${params.bookingId}`,
      mode: "sandbox",
      status: "authorized_test",
      disclosure: "Sandbox / Test-Mode booking authorization recorded. No real money is debited until live payment credentials & aggregator approval are configured."
    };
  }
  verifyCheckoutSignature(params) {
    if (!this.keySecret || !params.razorpaySignature) return false;
    const expected = crypto2.createHmac("sha256", this.keySecret).update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`).digest("hex");
    const a = Buffer.from(expected, "utf8");
    const b = Buffer.from(params.razorpaySignature.trim(), "utf8");
    if (a.length !== b.length) return false;
    return crypto2.timingSafeEqual(a, b);
  }
  verifyWebhookSignature(rawBody, signatureHeader) {
    if (!this.webhookSecret || !signatureHeader) return false;
    const expected = crypto2.createHmac("sha256", this.webhookSecret).update(rawBody).digest("hex");
    const expectedBuf = Buffer.from(expected, "utf8");
    const actualBuf = Buffer.from(signatureHeader.trim(), "utf8");
    if (expectedBuf.length !== actualBuf.length) return false;
    return crypto2.timingSafeEqual(expectedBuf, actualBuf);
  }
  async initiateRefund(params) {
    if (this.isLiveConfigured() && params.providerPaymentId?.startsWith("pay_")) {
      const authHeader = Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64");
      const resp = await fetch(
        `https://api.razorpay.com/v1/payments/${encodeURIComponent(params.providerPaymentId)}/refund`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${authHeader}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            amount: Math.max(100, Math.round(params.amountInr * 100)),
            notes: { reason: params.reason }
          })
        }
      );
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.id) {
        throw new Error(data.error?.description || `Razorpay refund failed (${resp.status}).`);
      }
      return { providerRefundId: data.id, mode: "live" };
    }
    return {
      providerRefundId: `rfnd_rec_${Date.now()}`,
      mode: "manual_or_sandbox"
    };
  }
};
var paymentGateway = new PaymentGatewayAdapter();

// server/store.ts
import crypto5 from "node:crypto";
import { createClient } from "@supabase/supabase-js";

// shared/legalConfig.ts
function readCleanEnv(env, key) {
  const raw = env[key];
  if (!raw) return "";
  return raw.trim().replace(/^["']|["']$/g, "");
}
function buildLegalIdentityConfig(env = typeof process !== "undefined" ? process.env : {}) {
  const legalEntityName = readCleanEnv(env, "LEGAL_ENTITY_NAME");
  const legalEntityType = readCleanEnv(env, "LEGAL_ENTITY_TYPE");
  const registeredAddress = readCleanEnv(env, "LEGAL_REGISTERED_ADDRESS");
  const principalPlaceOfBusiness = readCleanEnv(env, "LEGAL_BUSINESS_ADDRESS") || registeredAddress;
  const supportEmail = readCleanEnv(env, "LEGAL_SUPPORT_EMAIL");
  const refundEmail = readCleanEnv(env, "LEGAL_REFUND_EMAIL") || supportEmail;
  const privacyEmail = readCleanEnv(env, "LEGAL_PRIVACY_EMAIL") || supportEmail;
  const grievanceOfficerName = readCleanEnv(env, "LEGAL_GRIEVANCE_OFFICER_NAME");
  const grievanceOfficerDesignation = readCleanEnv(env, "LEGAL_GRIEVANCE_OFFICER_ROLE") || "Grievance & Compliance Officer";
  const grievanceOfficerEmail = readCleanEnv(env, "LEGAL_GRIEVANCE_OFFICER_EMAIL") || privacyEmail || supportEmail;
  const supportPhone = readCleanEnv(env, "LEGAL_SUPPORT_PHONE");
  const gstin = readCleanEnv(env, "LEGAL_GSTIN");
  const governingJurisdiction = readCleanEnv(env, "LEGAL_GOVERNING_JURISDICTION");
  const websiteUrl = readCleanEnv(env, "APP_URL").replace(/\/+$/, "") || "https://sathisarthi.vercel.app";
  const requiredChecks = [
    ["LEGAL_ENTITY_NAME", legalEntityName],
    ["LEGAL_ENTITY_TYPE", legalEntityType],
    ["LEGAL_REGISTERED_ADDRESS", registeredAddress],
    ["LEGAL_SUPPORT_EMAIL", supportEmail],
    ["LEGAL_REFUND_EMAIL", refundEmail],
    ["LEGAL_PRIVACY_EMAIL", privacyEmail],
    ["LEGAL_GRIEVANCE_OFFICER_NAME", grievanceOfficerName],
    ["LEGAL_GRIEVANCE_OFFICER_EMAIL", grievanceOfficerEmail],
    ["LEGAL_SUPPORT_PHONE", supportPhone],
    ["LEGAL_GOVERNING_JURISDICTION", governingJurisdiction]
  ];
  const missingFields = requiredChecks.filter(([, val]) => !val).map(([key]) => key);
  return {
    brandName: "SathiSarthi",
    tagline: "Apni Vibe. Apne Log.",
    websiteUrl,
    legalEntityName,
    legalEntityType,
    registeredAddress,
    principalPlaceOfBusiness,
    supportEmail,
    refundEmail,
    privacyEmail,
    grievanceOfficerName,
    grievanceOfficerDesignation,
    grievanceOfficerEmail,
    supportPhone,
    gstin,
    governingJurisdiction,
    effectiveDate: readCleanEnv(env, "LEGAL_EFFECTIVE_DATE") || "01 December 2026",
    lastUpdatedDate: readCleanEnv(env, "LEGAL_UPDATED_DATE") || "04 December 2026",
    missingFields,
    isConfigured: missingFields.length === 0
  };
}
var DEFAULT_LEGAL_IDENTITY = buildLegalIdentityConfig({});

// server/whatsapp.ts
import net from "node:net";
function getWhatsAppApiVersion() {
  return (process.env.WHATSAPP_API_VERSION || "v22.0").trim();
}
function isBlockedPrivateIp(ip) {
  if (!net.isIP(ip)) return false;
  const lower = ip.toLowerCase();
  if (lower === "127.0.0.1" || lower === "0.0.0.0" || lower === "::1" || lower === "::" || lower.startsWith("fc") || lower.startsWith("fd") || lower.startsWith("fe80:") || lower.startsWith("169.254.") || lower.startsWith("10.") || lower.startsWith("192.168.")) {
    return true;
  }
  if (lower.startsWith("172.")) {
    const second = Number(lower.split(".")[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}
function isSafePublicWebhookUrl(rawUrl) {
  const cleaned = String(rawUrl || "").trim();
  if (!cleaned) return false;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    const host = parsed.hostname.toLowerCase();
    if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || isBlockedPrivateIp(host)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
function isWhatsAppCloudApiConfigured() {
  return Boolean(
    process.env.WHATSAPP_CLOUD_TOKEN?.trim() && process.env.WHATSAPP_PHONE_NUMBER_ID?.trim()
  );
}
async function dispatchWhatsAppMessage(input) {
  const cc = input.defaultCountryCode || "+91";
  const digits = normalizeDigitsForWhatsApp(input.recipientPhone, cc);
  const formattedText = `*${input.title}*
${input.body}

\u2014 SathiSarthi (Apni Vibe. Apne Log.)`;
  const whatsappLink = buildWhatsAppShareUrl(input.recipientPhone, formattedText, cc);
  if (!digits || digits.length < 10) {
    return {
      status: "skipped_opt_out",
      provider: input.provider,
      detail: "No valid WhatsApp mobile number on profile; generated generic share link.",
      whatsappLink
    };
  }
  if (input.provider === "cloud_api" && isWhatsAppCloudApiConfigured()) {
    const token = process.env.WHATSAPP_CLOUD_TOKEN.trim();
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID.trim();
    const apiVersion = getWhatsAppApiVersion();
    try {
      const resp = await fetch(
        `https://graph.facebook.com/${encodeURIComponent(apiVersion)}/${encodeURIComponent(phoneId)}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: digits,
            type: "text",
            text: { body: formattedText }
          }),
          signal: AbortSignal.timeout(7e3)
        }
      );
      if (resp.ok) {
        return {
          status: "sent_cloud_api",
          provider: "meta_cloud_api",
          detail: `Delivered via Meta WhatsApp Cloud API (${apiVersion}) to +${digits}`,
          whatsappLink
        };
      }
      const errText = await resp.text().catch(() => "");
      return {
        status: "failed",
        provider: "meta_cloud_api",
        detail: `Cloud API delivery failed (${resp.status}). ${errText.slice(0, 140)}`,
        whatsappLink
      };
    } catch (err) {
      return {
        status: "failed",
        provider: "meta_cloud_api",
        detail: `Cloud API request failed (${err instanceof Error ? err.message : "timeout"}).`,
        whatsappLink
      };
    }
  }
  if (input.provider === "webhook" && input.webhookUrl && isSafePublicWebhookUrl(input.webhookUrl)) {
    try {
      const webhookHeaders = { "Content-Type": "application/json" };
      if (input.webhookAuth?.trim()) {
        webhookHeaders.Authorization = input.webhookAuth.trim();
      }
      const resp = await fetch(input.webhookUrl, {
        method: "POST",
        headers: webhookHeaders,
        body: JSON.stringify({
          channel: "whatsapp",
          to: `+${digits}`,
          recipientName: input.recipientName,
          title: input.title,
          message: formattedText,
          whatsappLink,
          sentAt: (/* @__PURE__ */ new Date()).toISOString()
        }),
        signal: AbortSignal.timeout(6e3)
      });
      if (resp.ok) {
        return {
          status: "sent_webhook",
          provider: "webhook",
          detail: `Delivered to WhatsApp webhook (+${digits})`,
          whatsappLink
        };
      }
      return {
        status: "failed",
        provider: "webhook",
        detail: `Webhook delivery failed (${resp.status}).`,
        whatsappLink
      };
    } catch (err) {
      return {
        status: "failed",
        provider: "webhook",
        detail: `Webhook delivery failed (${err instanceof Error ? err.message : "error"}).`,
        whatsappLink
      };
    }
  }
  return {
    status: "manual_wa_link",
    provider: input.provider === "cloud_api" ? "manual_wa_fallback" : input.provider,
    detail: `Manual click-to-WhatsApp link generated for +${digits} (not automatically delivered; configure Cloud API for automated sends).`,
    whatsappLink
  };
}

// server/supabaseAuth.ts
import crypto3 from "node:crypto";
var jwksCache = /* @__PURE__ */ new Map();
var JWKS_CACHE_TTL_MS = 15 * 60 * 1e3;
function resolveJwksUrl(supabaseUrl, configuredJwksUrl) {
  const direct = configuredJwksUrl?.trim() || "";
  if (direct) return direct;
  const base = supabaseUrl?.trim().replace(/\/+$/, "") || "";
  return base ? `${base}/auth/v1/.well-known/jwks.json` : "";
}
function base64UrlDecode(segment) {
  const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - normalized.length % 4);
  return Buffer.from(normalized + pad, "base64");
}
function decodeJwtParts(token) {
  const parts = token.split(".");
  if (parts.length !== 3 || parts.some((p) => !p)) return null;
  try {
    const header = JSON.parse(base64UrlDecode(parts[0]).toString("utf8"));
    const payload = JSON.parse(base64UrlDecode(parts[1]).toString("utf8"));
    const signature = base64UrlDecode(parts[2]);
    return {
      header,
      payload,
      signingInput: `${parts[0]}.${parts[1]}`,
      signature
    };
  } catch {
    return null;
  }
}
function isJwtClaimsValid(payload, expectedIssuerPrefix, nowSec = Math.floor(Date.now() / 1e3)) {
  if (typeof payload.sub !== "string" || !payload.sub.trim()) return false;
  if (typeof payload.exp !== "number" || payload.exp <= nowSec) return false;
  if (typeof payload.nbf === "number" && payload.nbf > nowSec + 30) return false;
  if (expectedIssuerPrefix) {
    const iss = typeof payload.iss === "string" ? payload.iss.replace(/\/+$/, "") : "";
    const prefix = expectedIssuerPrefix.replace(/\/+$/, "");
    if (!iss.startsWith(prefix)) return false;
  }
  return true;
}
function verifyJwtSignatureWithJwk(signingInput, signature, alg, jwk) {
  try {
    const publicKey = crypto3.createPublicKey({ key: jwk, format: "jwk" });
    const data = Buffer.from(signingInput, "utf8");
    if (alg === "ES256") {
      return crypto3.verify("sha256", data, { key: publicKey, dsaEncoding: "ieee-p1363" }, signature);
    }
    if (alg === "ES384") {
      return crypto3.verify("sha384", data, { key: publicKey, dsaEncoding: "ieee-p1363" }, signature);
    }
    if (alg === "RS256") {
      return crypto3.verify("sha256", data, publicKey, signature);
    }
    if (alg === "EdDSA") {
      return crypto3.verify(null, data, publicKey, signature);
    }
    return false;
  } catch {
    return false;
  }
}
async function fetchJwksKeys(jwksUrl, forceRefresh = false) {
  const cached = jwksCache.get(jwksUrl);
  if (!forceRefresh && cached && Date.now() - cached.fetchedAt < JWKS_CACHE_TTL_MS) {
    return cached.keys;
  }
  const parsed = new URL(jwksUrl);
  const isLocal = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
  if (parsed.protocol !== "https:" && !(isLocal && parsed.protocol === "http:")) {
    throw new Error("JWKS URL must use HTTPS.");
  }
  const res = await fetch(jwksUrl, { headers: { Accept: "application/json" } });
  if (!res.ok) {
    throw new Error(`JWKS fetch failed (${res.status})`);
  }
  const body = await res.json();
  const keys = Array.isArray(body.keys) ? body.keys : [];
  jwksCache.set(jwksUrl, { keys, fetchedAt: Date.now() });
  return keys;
}
async function verifySupabaseJwtViaJwks(token, jwksUrl, expectedIssuer) {
  if (!jwksUrl) return null;
  const decoded = decodeJwtParts(token);
  if (!decoded) return null;
  const alg = typeof decoded.header.alg === "string" ? decoded.header.alg : "";
  if (!["ES256", "ES384", "RS256", "EdDSA"].includes(alg)) {
    return null;
  }
  if (!isJwtClaimsValid(decoded.payload, expectedIssuer)) {
    return null;
  }
  try {
    const kid = typeof decoded.header.kid === "string" ? decoded.header.kid : void 0;
    let keys = await fetchJwksKeys(jwksUrl, false);
    let candidate = kid ? keys.find((k) => k.kid === kid) : keys[0];
    if (!candidate && kid) {
      keys = await fetchJwksKeys(jwksUrl, true);
      candidate = keys.find((k) => k.kid === kid);
    }
    if (!candidate) return null;
    const ok = verifyJwtSignatureWithJwk(decoded.signingInput, decoded.signature, alg, candidate);
    if (!ok) return null;
    return {
      sub: String(decoded.payload.sub),
      email: typeof decoded.payload.email === "string" ? decoded.payload.email : void 0,
      phone: typeof decoded.payload.phone === "string" ? decoded.payload.phone : void 0,
      userMetadata: decoded.payload.user_metadata && typeof decoded.payload.user_metadata === "object" ? decoded.payload.user_metadata : void 0
    };
  } catch {
    return null;
  }
}

// server/sessionToken.ts
import crypto4 from "node:crypto";
var TOKEN_PREFIX = "s1";
function toBase64Url(input) {
  return Buffer.from(input).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromBase64Url(input) {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - normalized.length % 4) % 4;
  return Buffer.from(normalized + "=".repeat(padLen), "base64").toString("utf8");
}
function createSignedSessionToken(claims, secret) {
  const fullClaims = {
    ...claims,
    jti: crypto4.randomBytes(16).toString("hex")
  };
  const payloadB64 = toBase64Url(JSON.stringify(fullClaims));
  const sig = crypto4.createHmac("sha256", secret).update(payloadB64).digest();
  return `${TOKEN_PREFIX}.${payloadB64}.${toBase64Url(sig)}`;
}
function verifySignedSessionToken(token, secret, nowMs = Date.now()) {
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== TOKEN_PREFIX) return null;
  const [, payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;
  try {
    const expectedSig = toBase64Url(
      crypto4.createHmac("sha256", secret).update(payloadB64).digest()
    );
    const a = Buffer.from(sigB64);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto4.timingSafeEqual(a, b)) {
      return null;
    }
    const parsed = JSON.parse(fromBase64Url(payloadB64));
    if (!parsed.uid || !parsed.role || typeof parsed.exp !== "number") {
      return null;
    }
    if (parsed.exp <= nowMs) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

// server/store.ts
var FALLBACK_SESSION_SECRET = crypto5.randomBytes(32).toString("hex");
var revokedFallbackTokenHashes = /* @__PURE__ */ new Set();
function getSessionSecret() {
  const configured = (process.env.SESSION_SECRET || "").trim();
  if (configured) return configured;
  if (isProductionRuntime()) {
    throw new Error("SESSION_SECRET environment variable must be configured in production.");
  }
  return FALLBACK_SESSION_SECRET;
}
function isMissingTableOrColumnError(err) {
  if (!err) return false;
  const code = String(err.code || "");
  const msg = String(err.message || "").toLowerCase();
  return code === "42P01" || code === "42703" || code === "42501" || code === "PGRST204" || code === "PGRST205" || msg.includes("permission denied") || msg.includes("schema cache") || msg.includes("does not exist") || msg.includes("could not find the table") || msg.includes("could not find the");
}
function cleanEnvValue(raw) {
  return String(raw || "").trim().replace(/^["']+|["']+$/g, "").replace(/(?:\\r|\\n)+$/gi, "").replace(/^["']+|["']+$/g, "").replace(/^Bearer\s+/i, "").replace(/[\r\n]+/g, "").trim();
}
function isPlaceholderSecret(val) {
  const lower = val.toLowerCase();
  return !val || lower.startsWith("your_") || lower.startsWith("replace_with_") || lower.startsWith("<") || lower.includes("placeholder");
}
function extractSupabaseProjectRef(url) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.endsWith(".supabase.co")) {
      return host.slice(0, -".supabase.co".length);
    }
    return "";
  } catch {
    return "";
  }
}
function inspectSupabaseSecretCandidate(source, rawValue, expectedRef) {
  const value = cleanEnvValue(rawValue).replace(/\s+/g, "");
  if (!value || isPlaceholderSecret(value)) {
    return { value, info: { source, format: "placeholder", usable: false } };
  }
  if (value.startsWith("sb_publishable_")) {
    return { value, info: { source, format: "sb_publishable_WRONG", usable: false } };
  }
  if (value.startsWith("sbp_")) {
    return { value, info: { source, format: "sbp_cli_token_WRONG", usable: false } };
  }
  if (value.startsWith("sb_secret_")) {
    return { value, info: { source, format: "sb_secret", usable: true } };
  }
  const parts = value.split(".");
  if (parts.length === 3 && parts.every(Boolean)) {
    try {
      const normalized = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - normalized.length % 4);
      const payload = JSON.parse(Buffer.from(normalized + pad, "base64").toString("utf8"));
      const jwtRole = typeof payload.role === "string" ? payload.role : "";
      const jwtRef = typeof payload.ref === "string" ? payload.ref : "";
      const refMatch = !expectedRef || !jwtRef ? void 0 : jwtRef === expectedRef;
      if (jwtRole === "anon") {
        return {
          value,
          info: { source, format: "jwt_anon_WRONG", jwtRole, jwtRef, refMatch, usable: false }
        };
      }
      if (refMatch === false) {
        return {
          value,
          info: {
            source,
            format: "jwt_project_mismatch",
            jwtRole: jwtRole || void 0,
            jwtRef,
            refMatch: false,
            usable: false
          }
        };
      }
      if (jwtRole === "service_role") {
        return {
          value,
          info: { source, format: "jwt_service_role", jwtRole, jwtRef, refMatch, usable: true }
        };
      }
    } catch {
    }
  }
  return { value, info: { source, format: "unrecognized_format", usable: false } };
}
function getSupabaseUrl() {
  return cleanEnvValue(
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL
  ).replace(/\s+/g, "").replace(/\/+$/, "");
}
var verifiedSecretEnvFingerprint = "";
var verifiedWorkingSecretKey = "";
var lastWorkingSource = "";
function getSecretEnvFingerprint() {
  return `${getSupabaseUrl()}::${cleanEnvValue(process.env.SUPABASE_SECRET_KEY)}::${cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY)}`;
}
function getSupabaseSecretCandidates() {
  const url = getSupabaseUrl();
  const expectedRef = extractSupabaseProjectRef(url);
  const rawPairs = [
    ["SUPABASE_SECRET_KEY", process.env.SUPABASE_SECRET_KEY],
    ["SUPABASE_SERVICE_ROLE_KEY", process.env.SUPABASE_SERVICE_ROLE_KEY]
  ];
  const inspected = rawPairs.filter(([, raw]) => Boolean(cleanEnvValue(raw))).map(([source, raw]) => inspectSupabaseSecretCandidate(source, raw || "", expectedRef));
  const seen = /* @__PURE__ */ new Set();
  const deduped = inspected.filter((item) => {
    if (!item.value || seen.has(item.value)) return false;
    seen.add(item.value);
    return true;
  });
  const fp = getSecretEnvFingerprint();
  if (verifiedWorkingSecretKey && verifiedSecretEnvFingerprint === fp) {
    deduped.sort((a, b) => {
      if (a.value === verifiedWorkingSecretKey) return -1;
      if (b.value === verifiedWorkingSecretKey) return 1;
      return Number(b.info.usable) - Number(a.info.usable);
    });
  } else {
    deduped.sort((a, b) => Number(b.info.usable) - Number(a.info.usable));
  }
  return deduped;
}
function getSupabaseSecretKey() {
  const candidates = getSupabaseSecretCandidates();
  const preferred = candidates.find((c) => c.info.usable);
  return preferred?.value || "";
}
function getSupabaseAnonKey() {
  const rawCandidates = [
    process.env.SUPABASE_PUBLISHABLE_KEY,
    process.env.SUPABASE_ANON_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY,
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    process.env.VITE_SUPABASE_ANON_KEY
  ];
  for (const raw of rawCandidates) {
    const cleaned = cleanEnvValue(raw).replace(/\s+/g, "");
    if (!cleaned || isPlaceholderSecret(cleaned) || cleaned.startsWith("sb_secret_")) continue;
    return cleaned;
  }
  return "";
}
function getSupabaseJwksUrl() {
  return resolveJwksUrl(getSupabaseUrl(), cleanEnvValue(process.env.SUPABASE_JWKS_URL));
}
function isSupabaseBackendConfigured() {
  const url = getSupabaseUrl();
  const secret = getSupabaseSecretKey();
  return Boolean(
    url && !isPlaceholderSecret(url) && secret && !secret.startsWith("sb_publishable_") && !isPlaceholderSecret(secret)
  );
}
function getPublicSupabaseConfig() {
  return {
    supabaseUrl: getSupabaseUrl(),
    supabasePublishableKey: getSupabaseAnonKey()
  };
}
function getStorageMode() {
  if (isSupabaseBackendConfigured()) return "supabase-postgres";
  if (isSqliteAvailable()) return "sqlite-local";
  return "unconfigured";
}
function getEnvStatus() {
  return {
    database: getStorageMode(),
    productionMode: isProductionRuntime(),
    supabaseUrlConfigured: Boolean(getSupabaseUrl()),
    secretKeyConfigured: Boolean(getSupabaseSecretKey()),
    publishableKeyConfigured: Boolean(getSupabaseAnonKey()),
    jwksUrlConfigured: Boolean(getSupabaseJwksUrl()),
    databaseUrlConfigured: Boolean(process.env.DATABASE_URL?.trim()),
    adminPasscodeConfigured: Boolean(process.env.ADMIN_PASSCODE),
    sessionSecretConfigured: Boolean(process.env.SESSION_SECRET?.trim())
  };
}
function isSupabaseAuthKeyError(err) {
  const msg = String(err?.message || "").toLowerCase();
  return msg.includes("unregistered api key") || msg.includes("invalid api key") || msg.includes("no api key found");
}
async function probeAndSelectWorkingSupabaseAdmin() {
  const url = getSupabaseUrl();
  const urlProjectRef = extractSupabaseProjectRef(url);
  const candidates = getSupabaseSecretCandidates();
  const fp = getSecretEnvFingerprint();
  const candidateResults = [];
  if (!url || isPlaceholderSecret(url) || candidates.length === 0) {
    return { client: null, activeSource: "", urlProjectRef, candidateResults };
  }
  let selectedClient = null;
  let activeSource = "";
  for (const cand of candidates) {
    if (cand.info.format === "sb_publishable_WRONG" || cand.info.format === "sbp_cli_token_WRONG" || cand.info.format === "jwt_anon_WRONG" || cand.info.format === "placeholder") {
      candidateResults.push({
        source: cand.info.source,
        format: cand.info.format,
        jwtRole: cand.info.jwtRole,
        jwtRef: cand.info.jwtRef,
        refMatch: cand.info.refMatch,
        authResult: `skipped_${cand.info.format}`
      });
      continue;
    }
    const testClient = createClient(url, cand.value, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    try {
      const { error } = await testClient.from("users").select("id").limit(1);
      if (!error || !isSupabaseAuthKeyError(error)) {
        verifiedSecretEnvFingerprint = fp;
        verifiedWorkingSecretKey = cand.value;
        lastWorkingSource = cand.info.source;
        supabaseAdminClient = testClient;
        supabaseAdminCacheKey = `${url}::${cand.value}`;
        selectedClient = testClient;
        activeSource = cand.info.source;
        candidateResults.push({
          source: cand.info.source,
          format: cand.info.format,
          jwtRole: cand.info.jwtRole,
          jwtRef: cand.info.jwtRef,
          refMatch: cand.info.refMatch,
          authResult: error ? `key_accepted_db_notice(${error.code || error.message})` : "ok"
        });
        break;
      }
      candidateResults.push({
        source: cand.info.source,
        format: cand.info.format,
        jwtRole: cand.info.jwtRole,
        jwtRef: cand.info.jwtRef,
        refMatch: cand.info.refMatch,
        authResult: `rejected(${error.message})`
      });
    } catch (probeErr) {
      candidateResults.push({
        source: cand.info.source,
        format: cand.info.format,
        jwtRole: cand.info.jwtRole,
        jwtRef: cand.info.jwtRef,
        refMatch: cand.info.refMatch,
        authResult: probeErr instanceof Error ? probeErr.message : "probe_error"
      });
    }
  }
  return { client: selectedClient, activeSource, urlProjectRef, candidateResults };
}
async function getRuntimeDiagnostics() {
  const base = getEnvStatus();
  const legalCfg = buildLegalIdentityConfig();
  const candidates = getSupabaseSecretCandidates();
  const secretKeyLooksPublishable = candidates.some(
    (c) => c.info.format === "sb_publishable_WRONG"
  ) && !candidates.some((c) => c.info.usable);
  const whatsappMode = isWhatsAppCloudApiConfigured() ? "cloud_api" : "manual_wa_link";
  if (!isSupabaseBackendConfigured()) {
    const urlProjectRef = extractSupabaseProjectRef(getSupabaseUrl()) || void 0;
    const rejectedKeySummary = candidates.filter((c) => !c.info.usable).map((c) => {
      if (c.info.format === "jwt_anon_WRONG") {
        return `${c.info.source} holds the public ANON JWT (role="anon") \u2014 replace it with your Secret Key (sb_secret_... or service_role JWT)`;
      }
      if (c.info.format === "sb_publishable_WRONG") {
        return `${c.info.source} starts with sb_publishable_ \u2014 replace it with your Secret Key (sb_secret_... or service_role JWT)`;
      }
      if (c.info.format === "jwt_project_mismatch") {
        return `${c.info.source} belongs to project "${c.info.jwtRef}" instead of "${urlProjectRef || "your Supabase project"}"`;
      }
      if (c.info.format === "sbp_cli_token_WRONG") {
        return `${c.info.source} holds a Supabase CLI token (sbp_...) instead of your project Secret Key`;
      }
      return `${c.info.source} has invalid/unrecognized secret key format (${c.info.format})`;
    }).join(" | ");
    return {
      ...base,
      secretKeyLooksPublishable,
      supabaseReachable: false,
      schema0002Ready: isSqliteAvailable(),
      schema0005Ready: isSqliteAvailable(),
      schema0006Ready: isSqliteAvailable(),
      whatsappMode,
      supabaseProjectRef: urlProjectRef,
      keyDiagnostics: candidates.map((c) => ({
        source: c.info.source,
        format: c.info.format,
        jwtRole: c.info.jwtRole,
        jwtRef: c.info.jwtRef,
        refMatch: c.info.refMatch,
        authResult: c.info.usable ? "unchecked" : `skipped_${c.info.format}`
      })),
      supabaseDiagnostic: rejectedKeySummary ? `SUPABASE_AUTH_KEY_INVALID: ${rejectedKeySummary}.` : isSqliteAvailable() ? "Using local SQLite storage (development only)" : "Production requires Supabase PostgreSQL (SUPABASE_URL + SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY)",
      legalIdentityConfigured: legalCfg.isConfigured,
      missingLegalFields: legalCfg.missingFields
    };
  }
  const probe = await probeAndSelectWorkingSupabaseAdmin();
  const sb = probe.client;
  if (!sb) {
    const mismatchMsg = probe.candidateResults.map(
      (r) => `${r.source}[${r.format}${r.refMatch === false ? `, jwtRef=${r.jwtRef}!=urlRef=${probe.urlProjectRef}` : ""}]: ${r.authResult}`
    ).join(" | ");
    return {
      ...base,
      secretKeyLooksPublishable,
      supabaseReachable: false,
      schema0002Ready: false,
      schema0005Ready: false,
      schema0006Ready: false,
      whatsappMode,
      supabaseProjectRef: probe.urlProjectRef || void 0,
      keyDiagnostics: probe.candidateResults,
      supabaseDiagnostic: mismatchMsg ? `SUPABASE_AUTH_KEY_INVALID (${mismatchMsg}). Re-copy your Secret Key (sb_secret_... or service_role JWT) from Supabase Project Settings -> API for project "${probe.urlProjectRef || "your project"}".` : "SUPABASE_AUTH_KEY_INVALID: No valid Supabase secret key found."
    };
  }
  try {
    const [usersCheck, adminCheck, sessionsCheck, richProfileCheck, hardeningCheck] = await Promise.all([
      sb.from("users").select("id").limit(1),
      sb.from("admin_credentials").select("id").limit(1),
      sb.from("sessions").select("token_hash").limit(1),
      sb.from("users").select("gender, photos_json, address").limit(1),
      sb.from("payment_orders").select("order_id").limit(1)
    ]);
    const supabaseReachable = !usersCheck.error;
    const schema0002Ready = supabaseReachable && !adminCheck.error && !sessionsCheck.error;
    const schema0005Ready = supabaseReachable && !richProfileCheck.error;
    const schema0006Ready = supabaseReachable && !hardeningCheck.error;
    let supabaseDiagnostic = "ok";
    if (usersCheck.error) {
      const rawMsg = String(usersCheck.error.message || "");
      if (isSupabaseAuthKeyError(usersCheck.error)) {
        const detail = probe.candidateResults.map((r) => `${r.source}[${r.format}]: ${r.authResult}`).join(" | ");
        supabaseDiagnostic = `SUPABASE_AUTH_KEY_INVALID: Supabase rejected ${detail || "SECRET KEY"}. Ensure the Secret Key (sb_secret_... or service_role JWT) in Vercel matches Supabase Project "${probe.urlProjectRef || ""}" -> Settings -> API Keys without quotes or extra whitespace.`;
      } else {
        supabaseDiagnostic = `${usersCheck.error.code || "SUPABASE_ERROR"}: ${rawMsg}`;
      }
    } else if (adminCheck.error || sessionsCheck.error) {
      const errObj = adminCheck.error || sessionsCheck.error;
      supabaseDiagnostic = `Migration 0002 / grant pending (${errObj?.code || "CHECK"}: ${errObj?.message || "run 0002 SQL migration"})`;
    } else if (richProfileCheck.error) {
      supabaseDiagnostic = `Migration 0005 pending (${richProfileCheck.error.message})`;
    } else if (hardeningCheck.error) {
      supabaseDiagnostic = `Migration 0006 pending (${hardeningCheck.error.message})`;
    }
    return {
      ...base,
      secretKeyLooksPublishable,
      supabaseReachable,
      schema0002Ready,
      schema0005Ready,
      schema0006Ready,
      whatsappMode,
      activeSecretSource: probe.activeSource || lastWorkingSource || void 0,
      supabaseProjectRef: probe.urlProjectRef || void 0,
      keyDiagnostics: probe.candidateResults,
      supabaseDiagnostic,
      legalIdentityConfigured: legalCfg.isConfigured,
      missingLegalFields: legalCfg.missingFields
    };
  } catch (err) {
    return {
      ...base,
      secretKeyLooksPublishable,
      supabaseReachable: false,
      schema0002Ready: false,
      schema0005Ready: false,
      schema0006Ready: false,
      whatsappMode,
      supabaseProjectRef: probe.urlProjectRef || void 0,
      keyDiagnostics: probe.candidateResults,
      supabaseDiagnostic: err instanceof Error ? err.message : "Supabase check failed"
    };
  }
}
var supabaseAdminClient = null;
var supabaseAdminCacheKey = "";
function getSupabaseAdmin() {
  const url = getSupabaseUrl();
  const key = getSupabaseSecretKey();
  if (!url || !key || key.startsWith("sb_publishable_")) return null;
  const cacheKey = `${url}::${key}`;
  if (!supabaseAdminClient || supabaseAdminCacheKey !== cacheKey) {
    supabaseAdminClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    supabaseAdminCacheKey = cacheKey;
  }
  return supabaseAdminClient;
}
function getSupabaseAnon() {
  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}
function parseJsonField(val, fallback) {
  if (val === null || val === void 0) return fallback;
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch {
      return fallback;
    }
  }
  return val;
}
function sanitizePublicEmail(emailVal) {
  const email = emailVal ? String(emailVal).trim() : "";
  if (!email) return "";
  if (email.endsWith("@anon.sathi.local") || email.endsWith("@phone.sathi.local")) {
    return "";
  }
  return email;
}
function isAnonymousRecord(row) {
  const email = row.email ? String(row.email).trim().toLowerCase() : "";
  const phone = row.phone ? String(row.phone).trim() : "";
  const id = row.id ? String(row.id) : "";
  if (email.endsWith("@anon.sathi.local") || id.startsWith("usr-anon-")) return true;
  return !email && !phone;
}
function parseStringArray(val) {
  const parsed = parseJsonField(val, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.map((v) => String(v)).filter(Boolean);
}
function toAuthedUser(row) {
  const photos = parseStringArray(row.photos_json);
  const avatar = row.avatar ? String(row.avatar) : photos[0] || "";
  const kycRaw = String(row.kyc_status || "Pending");
  return {
    id: String(row.id),
    role: row.role,
    displayName: String(row.display_name || "SathiSarthi Member"),
    email: sanitizePublicEmail(row.email),
    phone: row.phone ? String(row.phone) : "",
    city: String(row.city || "Jaipur"),
    kycStatus: kycRaw,
    livenessCompleted: Boolean(row.liveness_completed),
    planKey: String(row.active_plan_key || "customer-free"),
    enquiriesRemaining: Number(row.enquiries_remaining ?? 2),
    enquiriesTotal: Number(row.enquiries_total ?? 2),
    whatsappOptIn: row.whatsapp_opt_in === void 0 || row.whatsapp_opt_in === null ? true : Boolean(row.whatsapp_opt_in),
    whatsappNumber: row.whatsapp_number ? String(row.whatsapp_number) : row.phone ? String(row.phone) : "",
    gender: row.gender ? String(row.gender) : "",
    age: row.age !== null && row.age !== void 0 && Number(row.age) >= 18 ? Number(row.age) : void 0,
    avatar,
    photos,
    address: row.address ? String(row.address) : "",
    neighborhood: row.neighborhood ? String(row.neighborhood) : "",
    pincode: row.pincode ? String(row.pincode) : "",
    bio: row.bio ? String(row.bio) : "",
    profession: row.profession ? String(row.profession) : "",
    interests: parseStringArray(row.interests_json),
    languages: parseStringArray(row.languages_json),
    lookingFor: row.looking_for ? String(row.looking_for) : "",
    emergencyContactName: row.emergency_contact_name ? String(row.emergency_contact_name) : "",
    emergencyContactPhone: row.emergency_contact_phone ? String(row.emergency_contact_phone) : "",
    legalName: row.legal_name ? String(row.legal_name) : "",
    pronouns: row.pronouns ? String(row.pronouns) : "",
    dob: row.dob ? String(row.dob) : "",
    state: row.state ? String(row.state) : "",
    country: row.country ? String(row.country) : "India",
    restrictedBooking: Boolean(row.restricted_booking),
    emailVerified: row.email_verified === void 0 ? void 0 : Boolean(row.email_verified),
    phoneVerified: row.phone_verified === void 0 ? void 0 : Boolean(row.phone_verified),
    isAnonymous: isAnonymousRecord(row)
  };
}
function toAdminUserRecord(row) {
  const phone = row.phone ? String(row.phone) : "";
  const photos = parseStringArray(row.photos_json);
  const avatar = row.avatar ? String(row.avatar) : photos[0] || "";
  const kycRaw = String(row.kyc_status || "Pending");
  return {
    id: String(row.id),
    role: row.role || "customer",
    displayName: String(row.display_name || "SathiSarthi Member"),
    email: sanitizePublicEmail(row.email),
    phone,
    city: String(row.city || "Jaipur"),
    kycStatus: kycRaw,
    livenessCompleted: Boolean(row.liveness_completed),
    planKey: String(row.active_plan_key || "customer-free"),
    enquiriesRemaining: Number(row.enquiries_remaining ?? 2),
    enquiriesTotal: Number(row.enquiries_total ?? 2),
    whatsappOptIn: row.whatsapp_opt_in === void 0 || row.whatsapp_opt_in === null ? true : Boolean(row.whatsapp_opt_in),
    whatsappNumber: row.whatsapp_number ? String(row.whatsapp_number) : phone,
    isAnonymous: isAnonymousRecord(row),
    isDeleted: Boolean(row.is_deleted),
    restrictedBooking: Boolean(row.restricted_booking),
    moderationNote: row.moderation_note ? String(row.moderation_note) : "",
    emailVerified: row.email_verified === void 0 ? void 0 : Boolean(row.email_verified),
    phoneVerified: row.phone_verified === void 0 ? void 0 : Boolean(row.phone_verified),
    gender: row.gender ? String(row.gender) : "",
    age: row.age !== null && row.age !== void 0 && Number(row.age) >= 18 ? Number(row.age) : void 0,
    avatar,
    photos,
    address: row.address ? String(row.address) : "",
    neighborhood: row.neighborhood ? String(row.neighborhood) : "",
    pincode: row.pincode ? String(row.pincode) : "",
    bio: row.bio ? String(row.bio) : "",
    profession: row.profession ? String(row.profession) : "",
    interests: parseStringArray(row.interests_json),
    languages: parseStringArray(row.languages_json),
    lookingFor: row.looking_for ? String(row.looking_for) : "",
    emergencyContactName: row.emergency_contact_name ? String(row.emergency_contact_name) : "",
    emergencyContactPhone: row.emergency_contact_phone ? String(row.emergency_contact_phone) : "",
    legalName: row.legal_name ? String(row.legal_name) : "",
    pronouns: row.pronouns ? String(row.pronouns) : "",
    dob: row.dob ? String(row.dob) : "",
    state: row.state ? String(row.state) : "",
    country: row.country ? String(row.country) : "India",
    createdAt: String(row.created_at || (/* @__PURE__ */ new Date()).toISOString())
  };
}
var SEEDED_COMPANION_BY_ID = new Map(INITIAL_COMPANIONS.map((c) => [c.id, c]));
var SEEDED_BOOKING_AVATAR_BY_ID = new Map(
  INITIAL_BOOKINGS.map((b) => [b.id, b.companionAvatar])
);
function isLegacyGoogleImageUrl(url) {
  return typeof url === "string" && url.includes("lh3.googleusercontent.com");
}
function resolveCleanMediaUrl(rawUrl, fallbackUrl, forceSeeded = false) {
  const s = typeof rawUrl === "string" ? rawUrl.trim() : "";
  if (!s || forceSeeded || isLegacyGoogleImageUrl(s)) {
    return fallbackUrl;
  }
  return s;
}
function sanitizePublicSpots(rawSpots, seedComp) {
  const spots = parseJsonField(rawSpots, seedComp?.publicSpots || JAIPUR_VENUES);
  if (!Array.isArray(spots) || spots.length === 0) return seedComp?.publicSpots || JAIPUR_VENUES;
  return spots.map((spot, idx) => {
    const fallbackImg = seedComp?.publicSpots?.[idx]?.image || JAIPUR_VENUES[idx]?.image || JAIPUR_VENUES[0].image;
    return {
      ...spot,
      image: resolveCleanMediaUrl(spot?.image, fallbackImg)
    };
  });
}
function hydrateCompanion(row, reviewRows, usePostgresColumns) {
  const id = String(row.id);
  const seedComp = SEEDED_COMPANION_BY_ID.get(id);
  const isDemoRow = Boolean(row.is_demo);
  const cleanAvatar = resolveCleanMediaUrl(
    row.avatar,
    seedComp?.avatar || JAIPUR_VENUES[0].image,
    Boolean(isDemoRow && seedComp)
  );
  return {
    id,
    slug: String(row.slug),
    ownerUserId: row.owner_user_id ? String(row.owner_user_id) : void 0,
    status: row.status,
    isDemo: isDemoRow,
    isSponsored: Boolean(row.is_sponsored),
    acceptingBookings: Boolean(row.accepting_bookings),
    name: String(row.name),
    age: Number(row.age),
    tagline: String(row.tagline),
    city: row.city,
    neighborhood: String(row.neighborhood),
    neighborhoodKey: String(row.neighborhood_key),
    rating: Number(row.rating),
    reviewCount: Number(row.review_count),
    hourlyRate: Number(usePostgresColumns ? row.hourly_rate_inr : row.hourly_rate),
    minHours: Number(row.min_hours),
    vettingTier: Number(row.vetting_tier),
    verificationLabel: String(row.verification_label),
    languages: usePostgresColumns ? parseJsonField(row.languages, ["English", "Hindi"]) : parseJsonField(row.languages_json, ["English", "Hindi"]),
    bio: String(row.bio),
    extendedBio: String(row.extended_bio),
    interests: parseJsonField(row.interests_json, []),
    activities: parseJsonField(row.activities_json, []),
    activityCategories: parseJsonField(row.activity_categories_json, []),
    preferredVenues: parseJsonField(row.preferred_venues_json, []),
    avatar: cleanAvatar,
    avatarAlt: isDemoRow && seedComp ? seedComp.avatarAlt : String(row.avatar_alt || `Portrait of ${String(row.name)}`),
    availableToday: Boolean(row.available_today),
    weekendOnly: Boolean(row.weekend_only),
    memberSince: String(row.member_since || "Nov 2026"),
    completionRate: String(row.completion_rate || "100%"),
    avgResponse: String(row.avg_response || "~15 Minutes"),
    publicSpots: sanitizePublicSpots(row.public_spots_json, seedComp),
    permittedActivities: parseJsonField(row.permitted_activities_json, []),
    reviews: reviewRows.map((r) => ({
      id: String(r.id),
      author: String(r.author_name || "Verified Member"),
      initials: String(r.initials || "VM"),
      rating: Number(r.rating),
      date: String(r.created_at).slice(0, 10),
      comment: String(r.comment),
      activity: String(r.activity_title || "Platonic Meetup"),
      duration: String(r.duration_label || "2 Hours")
    })),
    availabilityMatrix: parseJsonField(row.availability_matrix_json, [])
  };
}
function hydrateBooking(row, usePostgresColumns) {
  const id = String(row.id);
  const companionId = String(row.companion_id);
  const seededAvatar = SEEDED_BOOKING_AVATAR_BY_ID.get(id) || SEEDED_COMPANION_BY_ID.get(companionId)?.avatar || JAIPUR_VENUES[0].image;
  return {
    id,
    customerId: String(row.customer_id),
    companionId,
    companionName: String(row.companion_name || "Verified Companion"),
    companionRole: String(row.companion_role || "Social Companion"),
    companionAvatar: resolveCleanMediaUrl(row.companion_avatar, seededAvatar),
    companionRating: Number(row.companion_rating ?? 5),
    companionWalks: Number(row.companion_walks ?? 0),
    activityTitle: String(row.activity_title),
    venueName: String(row.venue_name),
    venueArea: String(row.venue_area || ""),
    dateLabel: String(row.date_label),
    timeRange: String(row.time_range),
    durationHours: Number(row.duration_hours),
    escrowAmount: Number(usePostgresColumns ? row.escrow_amount_inr : row.escrow_amount),
    paymentMethod: String(row.payment_method),
    paymentStatus: row.payment_status,
    status: row.status,
    remainingMinutes: row.remaining_minutes ? Number(row.remaining_minutes) : void 0,
    coordinates: row.coordinates ? String(row.coordinates) : void 0,
    reviewed: Boolean(row.reviewed)
  };
}
function hydratePaymentOrder(row) {
  return {
    orderId: String(row.order_id),
    provider: String(row.provider || "razorpay_sandbox"),
    bookingId: row.booking_id ? String(row.booking_id) : void 0,
    userId: String(row.user_id),
    productType: row.product_type || "physical_meetup",
    planKey: row.plan_key ? String(row.plan_key) : void 0,
    amountInr: Number(row.amount_inr ?? 0),
    currency: String(row.currency || "INR"),
    status: String(row.status || "created"),
    providerOrderId: row.provider_order_id ? String(row.provider_order_id) : void 0,
    providerPaymentId: row.provider_payment_id ? String(row.provider_payment_id) : void 0,
    upiRef: row.upi_ref ? String(row.upi_ref) : void 0,
    receiptUrl: row.receipt_url ? String(row.receipt_url) : void 0,
    adminNote: row.admin_note ? String(row.admin_note) : void 0,
    verifiedBy: row.verified_by ? String(row.verified_by) : void 0,
    verifiedAt: row.verified_at ? String(row.verified_at) : void 0,
    createdAt: String(row.created_at || (/* @__PURE__ */ new Date()).toISOString())
  };
}
function hydrateRefundRecord(row) {
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    bookingId: row.booking_id ? String(row.booking_id) : void 0,
    userId: String(row.user_id),
    amountInr: Number(row.amount_inr ?? 0),
    reason: String(row.reason || ""),
    status: row.status || "processed",
    providerRefundId: row.provider_refund_id ? String(row.provider_refund_id) : void 0,
    processedBy: row.processed_by ? String(row.processed_by) : void 0,
    createdAt: String(row.created_at || (/* @__PURE__ */ new Date()).toISOString())
  };
}
function hydrateReportRecord(row) {
  return {
    id: String(row.id),
    reporterUserId: String(row.reporter_user_id),
    targetUserId: row.target_user_id ? String(row.target_user_id) : void 0,
    targetCompanionId: row.target_companion_id ? String(row.target_companion_id) : void 0,
    targetMessageId: row.target_message_id ? String(row.target_message_id) : void 0,
    targetType: row.target_type || "user",
    reason: String(row.reason || ""),
    details: String(row.details || ""),
    evidenceUrl: row.evidence_url ? String(row.evidence_url) : void 0,
    status: row.status || "open",
    resolutionNote: row.resolution_note ? String(row.resolution_note) : void 0,
    reviewedBy: row.reviewed_by ? String(row.reviewed_by) : void 0,
    createdAt: String(row.created_at || (/* @__PURE__ */ new Date()).toISOString())
  };
}
var seededOnce = false;
function getDemoUsersSeedRows(now) {
  return [
    {
      id: "usr-aarav-demo",
      role: "customer",
      display_name: "Aarav S.",
      email: "aarav.s@example.in",
      phone: "+919800000412",
      password_hash: "",
      city: "Jaipur",
      kyc_status: "Pending",
      liveness_completed: false,
      active_plan_key: "customer-plus",
      enquiries_remaining: 4,
      enquiries_total: 10,
      created_at: now
    },
    {
      id: "usr-aanya-demo",
      role: "companion",
      display_name: "Aanya S.",
      email: "aanya.s@example.in",
      phone: "+919800000811",
      password_hash: "",
      city: "Jaipur",
      kyc_status: "Pending",
      liveness_completed: false,
      active_plan_key: "companion-pro",
      enquiries_remaining: 200,
      enquiries_total: 200,
      created_at: now
    }
  ];
}
async function ensureStoreSeeded() {
  if (seededOnce) return;
  let sb = getSupabaseAdmin();
  if (!sb) {
    if (!isSqliteAvailable()) {
      seededOnce = true;
      return;
    }
    seedDatabaseIfEmpty();
    seededOnce = true;
    return;
  }
  try {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    let { data: demoExists, error: userErr } = await sb.from("users").select("id").eq("id", "usr-aarav-demo").maybeSingle();
    if (userErr && isSupabaseAuthKeyError(userErr)) {
      const probe = await probeAndSelectWorkingSupabaseAdmin();
      if (probe.client) {
        sb = probe.client;
        const retryRes = await sb.from("users").select("id").eq("id", "usr-aarav-demo").maybeSingle();
        demoExists = retryRes.data;
        userErr = retryRes.error;
      }
    }
    if (userErr) {
      console.warn("[Sathi Store] Supabase users check notice:", userErr.message);
      return;
    }
    if (!demoExists) {
      const { error: userSeedErr } = await sb.from("users").upsert(getDemoUsersSeedRows(now), { onConflict: "id" });
      if (userSeedErr) {
        console.warn("[Sathi Store] Demo user seed notice:", userSeedErr.message);
      }
    }
    const { data: existingCompRows, error } = await sb.from("companions").select("id, is_demo, avatar");
    if (error) {
      console.warn("[Sathi Store] Supabase companions seed check skipped:", error.message);
      return;
    }
    const existingMap = new Map(
      (existingCompRows || []).map((r) => [r.id, r])
    );
    const missingSeeds = INITIAL_COMPANIONS.filter((c) => !existingMap.has(c.id));
    for (const c of INITIAL_COMPANIONS) {
      const existing = existingMap.get(c.id);
      if (existing && existing.is_demo !== false && (isLegacyGoogleImageUrl(existing.avatar) || existing.avatar !== c.avatar)) {
        await sb.from("companions").update({
          avatar: c.avatar,
          avatar_alt: c.avatarAlt,
          public_spots_json: c.publicSpots
        }).eq("id", c.id);
      }
    }
    if (missingSeeds.length > 0) {
      for (const c of missingSeeds) {
        const coreRow = {
          id: c.id,
          slug: c.slug,
          owner_user_id: c.id === "aanya-s" ? "usr-aanya-demo" : null,
          status: "approved",
          is_demo: true,
          is_sponsored: c.id === "pooja-r",
          accepting_bookings: true,
          name: c.name,
          age: c.age,
          tagline: c.tagline,
          city: c.city,
          neighborhood: c.neighborhood,
          neighborhood_key: c.neighborhoodKey,
          rating: c.rating,
          review_count: c.reviewCount,
          hourly_rate_inr: c.hourlyRate,
          min_hours: c.minHours,
          vetting_tier: c.vettingTier,
          verification_label: c.verificationLabel,
          languages: c.languages,
          bio: c.bio,
          extended_bio: c.extendedBio,
          created_at: now
        };
        const fullRow = {
          ...coreRow,
          interests_json: c.interests,
          activities_json: c.activities,
          activity_categories_json: c.activityCategories,
          preferred_venues_json: c.preferredVenues,
          avatar: c.avatar,
          avatar_alt: c.avatarAlt,
          available_today: c.availableToday,
          weekend_only: c.weekendOnly,
          member_since: c.memberSince,
          completion_rate: c.completionRate,
          avg_response: c.avgResponse,
          public_spots_json: c.publicSpots,
          permitted_activities_json: c.permittedActivities,
          availability_matrix_json: c.availabilityMatrix
        };
        const { error: compErr } = await sb.from("companions").upsert(fullRow, { onConflict: "id" });
        if (compErr && isMissingTableOrColumnError(compErr)) {
          await sb.from("companions").upsert(coreRow, { onConflict: "id" });
        }
      }
    }
    if (existingMap.size === 0) {
      await sb.from("saved_profiles").upsert(
        { user_id: "usr-aarav-demo", companion_id: "aanya-s", created_at: now },
        { onConflict: "user_id,companion_id" }
      );
      for (const b of INITIAL_BOOKINGS) {
        const baseFee = Math.max(0, b.escrowAmount - 177);
        const coreBooking = {
          id: b.id,
          customer_id: "usr-aarav-demo",
          companion_id: b.companionId,
          activity_title: b.activityTitle,
          venue_name: b.venueName,
          date_label: b.dateLabel,
          time_range: b.timeRange,
          duration_hours: Math.round(b.durationHours),
          base_fee_inr: baseFee,
          platform_fee_inr: 150,
          gst_fee_inr: 27,
          escrow_amount_inr: b.escrowAmount,
          payment_method: "UPI (Sandbox)",
          payment_status: b.status === "past" ? "settled" : "authorized_test",
          status: b.status,
          reviewed: b.reviewed ?? false,
          idempotency_key: `seed-${b.id}`,
          created_at: now
        };
        const fullBooking = {
          ...coreBooking,
          companion_name: b.companionName,
          companion_role: b.companionRole,
          companion_avatar: b.companionAvatar,
          companion_rating: b.companionRating,
          companion_walks: b.companionWalks,
          venue_area: b.venueArea,
          remaining_minutes: b.remainingMinutes ?? null,
          coordinates: b.coordinates ?? null
        };
        const { error: bkErr } = await sb.from("bookings").upsert(fullBooking, { onConflict: "id" });
        if (bkErr && isMissingTableOrColumnError(bkErr)) {
          await sb.from("bookings").upsert(coreBooking, { onConflict: "id" });
        }
      }
      for (const m of INITIAL_CHAT_MESSAGES) {
        await sb.from("messages").upsert(
          {
            id: m.id,
            booking_id: "STH-JP-8842",
            sender_user_id: m.sender === "user" ? "usr-aarav-demo" : null,
            sender: m.sender,
            text: m.text,
            time_label: m.time,
            status: m.status ?? null,
            landmark_image: m.landmarkImage ?? null,
            landmark_label: m.landmarkLabel ?? null,
            system_title: m.systemTitle ?? null,
            created_at: now
          },
          { onConflict: "id" }
        );
      }
      const r = INITIAL_INCOMING_REQUEST;
      await sb.from("incoming_requests").upsert(
        {
          id: r.id,
          client_name: r.clientName,
          client_avatar: r.clientAvatar,
          verification_note: r.verificationNote,
          escrow_amount: r.escrowAmount,
          activity_title: r.activityTitle,
          date_time_label: r.dateTimeLabel,
          duration_label: r.durationLabel,
          venue_name: r.venueName,
          client_note: r.clientNote,
          status: r.status
        },
        { onConflict: "id" }
      );
    } else {
      for (const b of INITIAL_BOOKINGS) {
        await sb.from("bookings").update({ companion_avatar: b.companionAvatar }).eq("id", b.id).ilike("companion_avatar", "%lh3.googleusercontent.com%");
      }
      for (const m of INITIAL_CHAT_MESSAGES) {
        if (m.landmarkImage) {
          await sb.from("messages").update({ landmark_image: m.landmarkImage }).eq("id", m.id).ilike("landmark_image", "%lh3.googleusercontent.com%");
        }
      }
      await sb.from("incoming_requests").update({ client_avatar: INITIAL_INCOMING_REQUEST.clientAvatar }).eq("id", INITIAL_INCOMING_REQUEST.id).ilike("client_avatar", "%lh3.googleusercontent.com%");
    }
    seededOnce = true;
  } catch (err) {
    console.warn("[Sathi Store] Supabase seed notice:", err);
  }
}
var store = {
  async verifyAndSyncSupabaseJwt(token, overrides) {
    const sb = getSupabaseAdmin();
    if (!sb) return void 0;
    const jwksUrl = getSupabaseJwksUrl();
    const url = getSupabaseUrl();
    if (jwksUrl && token.includes(".") && token.split(".").length === 3) {
      const expectedIssuer = url ? `${url.replace(/\/+$/, "")}/auth/v1` : void 0;
      const verified = await verifySupabaseJwtViaJwks(token, jwksUrl, expectedIssuer);
      if (verified) {
        const syntheticAuthUser = {
          id: verified.sub,
          email: verified.email,
          phone: verified.phone,
          email_confirmed_at: verified.email ? (/* @__PURE__ */ new Date()).toISOString() : void 0,
          phone_confirmed_at: verified.phone ? (/* @__PURE__ */ new Date()).toISOString() : void 0,
          user_metadata: verified.userMetadata || {}
        };
        return this.syncSupabaseAuthUser(syntheticAuthUser, overrides);
      }
    }
    try {
      const { data: authData } = await sb.auth.getUser(token);
      if (authData?.user) {
        return this.syncSupabaseAuthUser(authData.user, overrides);
      }
    } catch {
      return void 0;
    }
    return void 0;
  },
  async getAuthenticatedUser(token) {
    const sb = getSupabaseAdmin();
    const tokenHash = hashToken(token);
    if (revokedFallbackTokenHashes.has(tokenHash)) {
      return void 0;
    }
    if (sb) {
      const { data: sess, error: sessErr } = await sb.from("sessions").select("user_id, role, expires_at").eq("token_hash", tokenHash).maybeSingle();
      if (sess) {
        if (new Date(String(sess.expires_at)).getTime() < Date.now()) {
          await sb.from("sessions").delete().eq("token_hash", tokenHash);
          return void 0;
        }
        const { data: u } = await sb.from("users").select("*").eq("id", sess.user_id).eq("is_deleted", false).maybeSingle();
        return u ? toAuthedUser({ ...u, role: sess.role || u.role }) : void 0;
      }
      if (token.startsWith("s1.")) {
        const claims = verifySignedSessionToken(token, getSessionSecret());
        if (claims) {
          if (!sessErr) {
            const { data: u } = await sb.from("users").select("*").eq("id", claims.uid).eq("is_deleted", false).maybeSingle();
            if (!u) return void 0;
          } else {
            const { data: u } = await sb.from("users").select("*").eq("id", claims.uid).eq("is_deleted", false).maybeSingle();
            if (u) return toAuthedUser({ ...u, role: claims.role });
            return {
              id: claims.uid,
              role: claims.role,
              displayName: claims.name,
              email: claims.email,
              phone: "",
              city: claims.city || "Jaipur",
              kycStatus: "KYC Verified",
              livenessCompleted: claims.role === "admin" || claims.role === "companion",
              planKey: claims.role === "companion" ? "companion-pro" : "customer-plus",
              enquiriesRemaining: claims.role === "admin" ? 100 : 4,
              enquiriesTotal: claims.role === "admin" ? 100 : 10
            };
          }
        }
      }
      if (!token.startsWith("s1.") && token.includes(".") && token.split(".").length === 3) {
        return this.verifyAndSyncSupabaseJwt(token);
      }
      return void 0;
    }
    if (!isSqliteAvailable()) {
      if (token.startsWith("s1.")) {
        const claims = verifySignedSessionToken(token, getSessionSecret());
        if (claims) {
          return {
            id: claims.uid,
            role: claims.role,
            displayName: claims.name,
            email: claims.email,
            phone: "",
            city: claims.city || "Jaipur",
            kycStatus: "KYC Verified",
            livenessCompleted: claims.role === "admin" || claims.role === "companion",
            planKey: claims.role === "companion" ? "companion-pro" : "customer-plus",
            enquiriesRemaining: claims.role === "admin" ? 100 : 4,
            enquiriesTotal: claims.role === "admin" ? 100 : 10
          };
        }
      }
      return void 0;
    }
    const row = db.prepare(
      `SELECT u.*, s.role AS session_role, s.expires_at
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ? AND u.is_deleted = 0`
    ).get(tokenHash);
    if (!row) return void 0;
    if (new Date(String(row.expires_at)).getTime() < Date.now()) {
      db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
      return void 0;
    }
    return toAuthedUser({ ...row, role: row.session_role || row.role });
  },
  async syncSupabaseAuthUser(authUser, overrides) {
    const sb = getSupabaseAdmin();
    if (!sb) {
      throw new Error("Supabase server credentials are not configured.");
    }
    const { data: existingByAuth, error: authLookupErr } = await sb.from("users").select("*").eq("auth_user_id", authUser.id).maybeSingle();
    if (existingByAuth) {
      return toAuthedUser(existingByAuth);
    }
    const supports0002UserCols = !isMissingTableOrColumnError(authLookupErr);
    const email = authUser.email ? authUser.email.toLowerCase() : null;
    const phone = authUser.phone ? normalizePhone(authUser.phone) : null;
    if (email) {
      const { data: byEmail } = await sb.from("users").select("*").eq("email", email).maybeSingle();
      if (byEmail) {
        if (supports0002UserCols) {
          const { data: updated } = await sb.from("users").update({ auth_user_id: authUser.id, email_verified: Boolean(authUser.email_confirmed_at) }).eq("id", byEmail.id).select("*").single();
          return toAuthedUser(updated || byEmail);
        }
        return toAuthedUser(byEmail);
      }
    }
    if (phone) {
      const { data: byPhone } = await sb.from("users").select("*").eq("phone", phone).maybeSingle();
      if (byPhone) {
        if (supports0002UserCols) {
          const { data: updated } = await sb.from("users").update({ auth_user_id: authUser.id, phone_verified: Boolean(authUser.phone_confirmed_at) }).eq("id", byPhone.id).select("*").single();
          return toAuthedUser(updated || byPhone);
        }
        return toAuthedUser(byPhone);
      }
    }
    const meta = authUser.user_metadata || {};
    const displayName = overrides?.displayName || String(meta.display_name || meta.full_name || (email ? email.split("@")[0] : "") || "Sathi Member");
    const city = overrides?.city || String(meta.city || "Jaipur");
    const id = `usr-${authUser.id.replace(/-/g, "")}`;
    const coreInsert = {
      id,
      role: "customer",
      display_name: displayName,
      email: email || `${id}@phone.sathi.local`,
      phone: phone || "",
      password_hash: "",
      city,
      kyc_status: "Pending",
      liveness_completed: false,
      active_plan_key: "customer-free",
      enquiries_remaining: 2,
      enquiries_total: 2,
      created_at: (/* @__PURE__ */ new Date()).toISOString()
    };
    const payload = supports0002UserCols ? {
      ...coreInsert,
      auth_user_id: authUser.id,
      email,
      phone,
      phone_verified: Boolean(authUser.phone_confirmed_at),
      email_verified: Boolean(authUser.email_confirmed_at)
    } : coreInsert;
    const { data: created, error } = await sb.from("users").insert(payload).select("*").single();
    if (error) {
      if (isMissingTableOrColumnError(error)) {
        const { data: fallbackCreated, error: fbErr } = await sb.from("users").upsert(coreInsert, { onConflict: "id" }).select("*").single();
        if (!fbErr && fallbackCreated) return toAuthedUser(fallbackCreated);
      }
      throw new Error(error.message);
    }
    return toAuthedUser(created);
  },
  async createSession(tokenHash, userId, role, expiresAt) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from("sessions").insert({
        token_hash: tokenHash,
        user_id: userId,
        role,
        expires_at: expiresAt,
        created_at: now
      });
      if (error) {
        if (isMissingTableOrColumnError(error) || error.code === "23503") {
          console.warn("[Sathi Store] Using signed stateless session fallback:", error.message);
          return;
        }
        throw new Error(
          `Supabase sessions error (${error.message}). Run supabase/migrations/0002_production_full_schema_and_auth.sql in Supabase SQL Editor.`
        );
      }
      return;
    }
    if (!isSqliteAvailable()) {
      return;
    }
    db.prepare(
      "INSERT INTO sessions (token_hash, user_id, role, expires_at, created_at) VALUES (?, ?, ?, ?, ?)"
    ).run(tokenHash, userId, role, expiresAt, now);
  },
  async deleteSession(token) {
    const tokenHash = hashToken(token);
    revokedFallbackTokenHashes.add(tokenHash);
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("sessions").delete().eq("token_hash", tokenHash);
      return;
    }
    if (!isSqliteAvailable()) return;
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
  },
  async buildSessionPayload(user, token) {
    const richFields = {
      whatsappOptIn: user.whatsappOptIn ?? true,
      whatsappNumber: user.whatsappNumber ?? user.phone,
      gender: user.gender || "",
      age: user.age,
      avatar: user.avatar || "",
      photos: user.photos || [],
      address: user.address || "",
      neighborhood: user.neighborhood || "",
      pincode: user.pincode || "",
      bio: user.bio || "",
      profession: user.profession || "",
      interests: user.interests || [],
      languages: user.languages || [],
      lookingFor: user.lookingFor || "",
      emergencyContactName: user.emergencyContactName || "",
      emergencyContactPhone: user.emergencyContactPhone || "",
      legalName: user.legalName || "",
      pronouns: user.pronouns || "",
      dob: user.dob || "",
      state: user.state || "",
      country: user.country || "India",
      restrictedBooking: Boolean(user.restrictedBooking),
      emailVerified: user.emailVerified,
      phoneVerified: user.phoneVerified,
      isAnonymous: Boolean(user.isAnonymous),
      token
    };
    const sb = getSupabaseAdmin();
    if (sb) {
      const [{ data: plan2 }, { data: savedRows2 }] = await Promise.all([
        sb.from("subscription_plans").select("name").eq("key", user.planKey).maybeSingle(),
        sb.from("saved_profiles").select("companion_id").eq("user_id", user.id)
      ]);
      return {
        id: user.id,
        signedIn: true,
        role: user.role,
        name: user.displayName,
        phone: user.phone,
        email: user.email,
        city: user.city,
        kycStatus: user.kycStatus,
        planName: plan2?.name || "Sathi Plus",
        enquiriesRemaining: user.enquiriesRemaining,
        enquiriesTotal: user.enquiriesTotal,
        livenessCompleted: user.livenessCompleted,
        savedCompanionIds: (savedRows2 || []).map((s) => String(s.companion_id)),
        ...richFields
      };
    }
    if (!isSqliteAvailable()) {
      return {
        id: user.id,
        signedIn: true,
        role: user.role,
        name: user.displayName,
        phone: user.phone,
        email: user.email,
        city: user.city,
        kycStatus: user.kycStatus,
        planName: "Sathi Plus",
        enquiriesRemaining: user.enquiriesRemaining,
        enquiriesTotal: user.enquiriesTotal,
        livenessCompleted: user.livenessCompleted,
        savedCompanionIds: [],
        ...richFields
      };
    }
    const plan = db.prepare("SELECT name FROM subscription_plans WHERE key = ?").get(user.planKey);
    const savedRows = db.prepare("SELECT companion_id FROM saved_profiles WHERE user_id = ?").all(user.id);
    return {
      id: user.id,
      signedIn: true,
      role: user.role,
      name: user.displayName,
      phone: user.phone,
      email: user.email,
      city: user.city,
      kycStatus: user.kycStatus,
      planName: plan?.name || "Sathi Plus",
      enquiriesRemaining: user.enquiriesRemaining,
      enquiriesTotal: user.enquiriesTotal,
      livenessCompleted: user.livenessCompleted,
      savedCompanionIds: savedRows.map((s) => s.companion_id),
      ...richFields
    };
  },
  async getAdminStatus() {
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE);
    const sb = getSupabaseAdmin();
    if (sb) {
      const [{ data, error: credErr }, { count: adminCount, error: usersErr }] = await Promise.all([
        sb.from("admin_credentials").select("id").eq("id", 1).maybeSingle(),
        sb.from("users").select("id", { count: "exact", head: true }).eq("role", "admin").eq("is_deleted", false)
      ]);
      if (credErr) {
        throw new Error(`Supabase admin_credentials error: ${credErr.message}`);
      }
      if (usersErr) {
        throw new Error(`Supabase admin user check error: ${usersErr.message}`);
      }
      const dbClaimed2 = Boolean(data) || (adminCount ?? 0) > 0;
      return {
        adminConfigured: envConfigured || dbClaimed2,
        source: envConfigured ? "env" : dbClaimed2 ? "claimed" : "unclaimed",
        storageReady: true
      };
    }
    if (!isSqliteAvailable()) {
      throw new Error("STORAGE_UNAVAILABLE");
    }
    const credExists = Boolean(db.prepare("SELECT id FROM admin_credentials WHERE id = 1").get());
    const adminRowCount = db.prepare(`SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND is_deleted = 0`).get().count;
    const dbClaimed = credExists || adminRowCount > 0;
    return {
      adminConfigured: envConfigured || dbClaimed,
      source: envConfigured ? "env" : dbClaimed ? "claimed" : "unclaimed",
      storageReady: true
    };
  },
  async claimAdmin(email, passHash) {
    const cleanEmail = email.trim().toLowerCase();
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const [{ data: existing2, error: lookupError }, { count: existingAdminUsers }] = await Promise.all([
        sb.from("admin_credentials").select("id").eq("id", 1).maybeSingle(),
        sb.from("users").select("id", { count: "exact", head: true }).eq("role", "admin").eq("is_deleted", false)
      ]);
      if (lookupError) {
        throw new Error(
          `Supabase table error (${lookupError.message}). Run supabase/migrations/0002_production_full_schema_and_auth.sql in Supabase SQL Editor.`
        );
      }
      if (existing2 || (existingAdminUsers ?? 0) > 0) throw new Error("ADMIN_ALREADY_CLAIMED");
      const { error: credErr } = await sb.from("admin_credentials").insert({
        id: 1,
        email: cleanEmail,
        password_hash: passHash,
        claimed_at: now
      });
      if (credErr) throw new Error(credErr.message);
      const { data: existingUser } = await sb.from("users").select("*").eq("email", cleanEmail).maybeSingle();
      let adminUserRow = null;
      if (existingUser) {
        const { data: updated, error: updateErr } = await sb.from("users").update({
          role: "admin",
          password_hash: passHash,
          liveness_completed: true,
          enquiries_remaining: 100,
          enquiries_total: 100
        }).eq("id", existingUser.id).select("*").single();
        if (updateErr) throw new Error(updateErr.message);
        adminUserRow = updated;
      } else {
        const { data: upserted, error: upsertErr } = await sb.from("users").upsert(
          {
            id: "usr-admin-primary",
            role: "admin",
            display_name: "Trust Administrator",
            email: cleanEmail,
            phone: "",
            password_hash: passHash,
            city: "Bengaluru",
            kyc_status: "KYC Verified",
            liveness_completed: true,
            active_plan_key: "customer-patron",
            enquiries_remaining: 100,
            enquiries_total: 100,
            created_at: now
          },
          { onConflict: "id" }
        ).select("*").single();
        if (upsertErr) throw new Error(upsertErr.message);
        adminUserRow = upserted;
      }
      await sb.from("admin_audit_logs").insert({
        id: `aud-${Date.now()}`,
        actor_name: cleanEmail,
        action: "ADMIN_CLAIMED",
        target_type: "admin_credentials",
        target_id: "1",
        reason: "Initial workspace admin bootstrap claim",
        created_at: now
      });
      return toAuthedUser(adminUserRow);
    }
    if (!isSqliteAvailable()) {
      throw new Error("STORAGE_UNAVAILABLE");
    }
    const existing = db.prepare("SELECT id FROM admin_credentials WHERE id = 1").get();
    const existingAdminUser = db.prepare(`SELECT id FROM users WHERE role = 'admin' AND is_deleted = 0 LIMIT 1`).get();
    if (existing || existingAdminUser) throw new Error("ADMIN_ALREADY_CLAIMED");
    db.exec("BEGIN IMMEDIATE");
    try {
      db.prepare(
        "INSERT INTO admin_credentials (id, email, password_hash, claimed_at) VALUES (1, ?, ?, ?)"
      ).run(cleanEmail, passHash, now);
      const existingByEmail = db.prepare("SELECT * FROM users WHERE LOWER(email) = ?").get(cleanEmail);
      let adminId = "usr-admin-primary";
      if (existingByEmail) {
        adminId = String(existingByEmail.id);
        db.prepare(
          `UPDATE users SET role = 'admin', password_hash = ?, liveness_completed = 1, enquiries_remaining = 100, enquiries_total = 100 WHERE id = ?`
        ).run(passHash, adminId);
      } else {
        db.prepare(
          `INSERT OR REPLACE INTO users (
            id, role, display_name, email, phone, password_hash, city,
            kyc_status, liveness_completed, active_plan_key, enquiries_remaining, enquiries_total, created_at
          ) VALUES ('usr-admin-primary', 'admin', 'Trust Administrator', ?, '+91 080 4122-7788', ?, 'Bengaluru', 'KYC Verified', 1, 'customer-patron', 100, 100, ?)`
        ).run(cleanEmail, passHash, now);
      }
      db.prepare(
        `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
         VALUES (?, ?, 'ADMIN_CLAIMED', 'admin_credentials', '1', 'Initial workspace admin bootstrap claim', ?)`
      ).run(`aud-${Date.now()}`, cleanEmail, now);
      db.exec("COMMIT");
      const finalRow = db.prepare("SELECT * FROM users WHERE id = ?").get(adminId);
      return toAuthedUser(finalRow);
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  },
  async verifyAndLoadAdmin(passcode, email) {
    const envPass = process.env.ADMIN_PASSCODE;
    const sb = getSupabaseAdmin();
    const cleanEmail = email?.trim().toLowerCase() || "";
    if (!sb && !isSqliteAvailable()) {
      throw new Error("STORAGE_UNAVAILABLE");
    }
    let claimed;
    if (sb) {
      const { data } = await sb.from("admin_credentials").select("email, password_hash").eq("id", 1).maybeSingle();
      if (data) claimed = { email: String(data.email), password_hash: String(data.password_hash) };
    } else {
      claimed = db.prepare("SELECT email, password_hash FROM admin_credentials WHERE id = 1").get();
    }
    let valid = false;
    const adminEmail = cleanEmail || claimed?.email || "admin@sathisarthi.com";
    if (envPass) {
      const a = Buffer.from(passcode);
      const b = Buffer.from(envPass);
      valid = a.length === b.length && crypto5.timingSafeEqual(a, b);
    } else if (claimed) {
      const emailOk = !cleanEmail || cleanEmail === claimed.email.toLowerCase();
      valid = emailOk && verifyPassword(passcode, claimed.password_hash);
    }
    if (!valid && cleanEmail) {
      const userRow = await this.findUserRowByIdentifier(cleanEmail);
      if (userRow && (userRow.role === "admin" || userRow.role === "moderator") && userRow.password_hash && verifyPassword(passcode, String(userRow.password_hash))) {
        return toAuthedUser(userRow);
      }
      const sbAnon = getSupabaseAnon();
      if (sb && sbAnon) {
        const { data: authData } = await sbAnon.auth.signInWithPassword({
          email: cleanEmail,
          password: passcode
        });
        if (authData?.user) {
          const synced = await this.syncSupabaseAuthUser(authData.user);
          if (synced.role === "admin" || synced.role === "moderator") {
            return synced;
          }
        }
      }
    }
    if (!valid) return null;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    if (sb) {
      const existingByEmail2 = await this.findUserRowByIdentifier(adminEmail);
      if (existingByEmail2) {
        if (existingByEmail2.role !== "admin") {
          const { data: promoted } = await sb.from("users").update({ role: "admin" }).eq("id", existingByEmail2.id).select("*").single();
          if (promoted) return toAuthedUser(promoted);
        }
        return toAuthedUser(existingByEmail2);
      }
      const { data: existingPrimary } = await sb.from("users").select("*").eq("id", "usr-admin-primary").maybeSingle();
      if (existingPrimary) {
        if (cleanEmail && String(existingPrimary.email || "").toLowerCase() !== cleanEmail) {
          const { data: updatedPrimary } = await sb.from("users").update({ email: cleanEmail, role: "admin" }).eq("id", "usr-admin-primary").select("*").single();
          if (updatedPrimary) return toAuthedUser(updatedPrimary);
        }
        return toAuthedUser(existingPrimary);
      }
      const { data: insertedAdmin, error: insErr } = await sb.from("users").insert({
        id: "usr-admin-primary",
        role: "admin",
        display_name: "Trust Administrator",
        email: adminEmail,
        phone: "",
        password_hash: claimed?.password_hash || hashPassword(passcode),
        city: "Bengaluru",
        kyc_status: "KYC Verified",
        liveness_completed: true,
        active_plan_key: "customer-patron",
        enquiries_remaining: 100,
        enquiries_total: 100,
        created_at: now
      }).select("*").single();
      if (insErr) {
        return {
          id: "usr-admin-primary",
          role: "admin",
          displayName: "Trust Administrator",
          email: adminEmail,
          phone: "",
          city: "Bengaluru",
          kycStatus: "KYC Verified",
          livenessCompleted: true,
          planKey: "customer-patron",
          enquiriesRemaining: 100,
          enquiriesTotal: 100
        };
      }
      return toAuthedUser(insertedAdmin);
    }
    const existingByEmail = db.prepare("SELECT * FROM users WHERE LOWER(email) = ?").get(adminEmail);
    if (existingByEmail) {
      if (existingByEmail.role !== "admin") {
        db.prepare(`UPDATE users SET role = 'admin' WHERE id = ?`).run(String(existingByEmail.id));
        existingByEmail.role = "admin";
      }
      return toAuthedUser(existingByEmail);
    }
    db.prepare(
      `INSERT OR IGNORE INTO users (
        id, role, display_name, email, phone, password_hash, city,
        kyc_status, liveness_completed, active_plan_key, enquiries_remaining, enquiries_total, created_at
      ) VALUES ('usr-admin-primary', 'admin', 'Trust Administrator', ?, '+91 080 4122-7788', ?, 'Bengaluru', 'KYC Verified', 1, 'customer-patron', 100, 100, ?)`
    ).run(adminEmail, claimed?.password_hash || hashPassword(passcode), now);
    const row = db.prepare(`SELECT * FROM users WHERE id = 'usr-admin-primary'`).get();
    return toAuthedUser(row);
  },
  async getDemoUser(preset) {
    const targetId = preset === "companion" ? "usr-aanya-demo" : "usr-aarav-demo";
    const fallbackDemo = toAuthedUser(
      getDemoUsersSeedRows((/* @__PURE__ */ new Date()).toISOString()).find((r) => r.id === targetId)
    );
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb.from("users").select("*").eq("id", targetId).eq("is_deleted", false).maybeSingle();
      if (data) return toAuthedUser(data);
      const seedRow = getDemoUsersSeedRows((/* @__PURE__ */ new Date()).toISOString()).find((r) => r.id === targetId);
      const { data: inserted } = await sb.from("users").upsert(seedRow, { onConflict: "id" }).select("*").maybeSingle();
      return inserted ? toAuthedUser(inserted) : fallbackDemo;
    }
    if (!isSqliteAvailable()) return fallbackDemo;
    const row = db.prepare("SELECT * FROM users WHERE id = ? AND is_deleted = 0").get(targetId);
    return row ? toAuthedUser(row) : fallbackDemo;
  },
  async findUserRowByIdentifier(identifier) {
    const trimmed = identifier.trim();
    const lowerEmail = trimmed.toLowerCase();
    const normalizedPhone = normalizePhone(trimmed);
    const digitsOnly = trimmed.replace(/\D/g, "");
    const last10 = digitsOnly.length >= 10 ? `+91${digitsOnly.slice(-10)}` : "";
    const phoneCandidates = Array.from(
      new Set([normalizedPhone, trimmed, digitsOnly, last10].filter(Boolean))
    );
    const sb = getSupabaseAdmin();
    if (sb) {
      if (trimmed.includes("@")) {
        const { data: data2 } = await sb.from("users").select("*").ilike("email", lowerEmail).eq("is_deleted", false).limit(1).maybeSingle();
        return data2 || void 0;
      }
      if (trimmed.startsWith("usr-")) {
        const { data: data2 } = await sb.from("users").select("*").eq("id", trimmed).eq("is_deleted", false).maybeSingle();
        return data2 || void 0;
      }
      if (phoneCandidates.length === 0) return void 0;
      const { data } = await sb.from("users").select("*").in("phone", phoneCandidates).eq("is_deleted", false).limit(1).maybeSingle();
      return data || void 0;
    }
    if (!isSqliteAvailable()) return void 0;
    const rows = db.prepare("SELECT * FROM users WHERE is_deleted = 0").all();
    return rows.find((r) => {
      const rId = String(r.id || "");
      const rEmail = String(r.email || "").toLowerCase();
      const rawPhone = String(r.phone || "");
      const rPhone = normalizePhone(rawPhone);
      return rId === trimmed || rEmail && rEmail === lowerEmail || rPhone && normalizedPhone && rPhone === normalizedPhone || rPhone && last10 && rPhone === last10 || rawPhone && phoneCandidates.includes(rawPhone);
    });
  },
  async registerLocalUser(params) {
    const cleanEmail = params.email?.trim().toLowerCase() || "";
    const cleanPhone = params.phone ? normalizePhone(params.phone) : "";
    const waNumber = params.whatsappNumber ? normalizePhone(params.whatsappNumber) : cleanPhone;
    const waOptIn = params.whatsappOptIn ?? Boolean(waNumber);
    const cleanAvatar = params.avatar?.trim() || "";
    const initialPhotos = cleanAvatar ? [cleanAvatar] : [];
    const passHash = hashPassword(params.password);
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const userId = `usr-${crypto5.randomBytes(6).toString("hex")}`;
    const sb = getSupabaseAdmin();
    if (!sb && !isSqliteAvailable()) {
      throw new Error("STORAGE_UNAVAILABLE");
    }
    if (sb) {
      if (cleanEmail) {
        const { data: ex } = await sb.from("users").select("id").ilike("email", cleanEmail).eq("is_deleted", false).maybeSingle();
        if (ex) return { conflict: "An account with this email already exists." };
      }
      if (cleanPhone) {
        const { data: ex } = await sb.from("users").select("id").eq("phone", cleanPhone).eq("is_deleted", false).maybeSingle();
        if (ex) return { conflict: "An account with this mobile number already exists." };
      }
      const basePayload = {
        id: userId,
        role: "customer",
        display_name: params.name,
        email: cleanEmail || null,
        phone: cleanPhone || null,
        password_hash: passHash,
        city: params.city,
        kyc_status: "Pending",
        liveness_completed: false,
        active_plan_key: "customer-free",
        enquiries_remaining: 2,
        enquiries_total: 2,
        created_at: now
      };
      const attemptWith0005 = await sb.from("users").insert({
        ...basePayload,
        whatsapp_opt_in: waOptIn,
        whatsapp_number: waNumber,
        age_confirmed: true,
        platonic_consent: true,
        gender: params.gender || "",
        age: params.age ?? null,
        avatar: cleanAvatar,
        photos_json: initialPhotos,
        address: params.address?.trim() || "",
        neighborhood: params.neighborhood?.trim() || "",
        pincode: params.pincode?.trim() || "",
        bio: params.bio?.trim() || ""
      }).select("*").single();
      if (!attemptWith0005.error) {
        return { user: toAuthedUser(attemptWith0005.data) };
      }
      if (isMissingTableOrColumnError(attemptWith0005.error)) {
        const attempt0003 = await sb.from("users").insert({
          ...basePayload,
          whatsapp_opt_in: waOptIn,
          whatsapp_number: waNumber,
          age_confirmed: true,
          platonic_consent: true
        }).select("*").single();
        if (!attempt0003.error) return { user: toAuthedUser(attempt0003.data) };
        const fallbackAttempt = await sb.from("users").insert(basePayload).select("*").single();
        if (fallbackAttempt.error) throw new Error(fallbackAttempt.error.message);
        return { user: toAuthedUser(fallbackAttempt.data) };
      }
      throw new Error(attemptWith0005.error.message);
    }
    if (cleanEmail) {
      const ex = db.prepare("SELECT id FROM users WHERE LOWER(email) = ? AND is_deleted = 0").get(cleanEmail);
      if (ex) return { conflict: "An account with this email already exists." };
    }
    if (cleanPhone) {
      const existingUsers = db.prepare("SELECT id, phone FROM users WHERE is_deleted = 0").all();
      if (existingUsers.some((u) => normalizePhone(u.phone) === cleanPhone)) {
        return { conflict: "An account with this mobile number already exists." };
      }
    }
    const sqliteEmail = cleanEmail || `phone-${cleanPhone.replace(/\D/g, "")}-${userId.slice(-4)}@phone.sathi.local`;
    db.prepare(`
      INSERT INTO users (
        id, role, display_name, email, phone, password_hash, city,
        kyc_status, liveness_completed, active_plan_key, enquiries_remaining, enquiries_total,
        whatsapp_opt_in, whatsapp_number, gender, age, avatar, photos_json,
        address, neighborhood, pincode, bio, created_at
      ) VALUES (?, 'customer', ?, ?, ?, ?, ?, 'Pending', 0, 'customer-free', 2, 2, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      userId,
      params.name,
      sqliteEmail,
      cleanPhone,
      passHash,
      params.city,
      waOptIn ? 1 : 0,
      waNumber,
      params.gender || "",
      params.age ?? null,
      cleanAvatar,
      JSON.stringify(initialPhotos),
      params.address?.trim() || "",
      params.neighborhood?.trim() || "",
      params.pincode?.trim() || "",
      params.bio?.trim() || "",
      now
    );
    const inserted = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
    return { user: toAuthedUser(inserted) };
  },
  async registerAnonymousVisitor(params) {
    const tag = crypto5.randomBytes(2).toString("hex").toUpperCase();
    const cleanName = params.name?.trim() || `Sathi Visitor #${tag}`;
    const userId = `usr-anon-${crypto5.randomBytes(6).toString("hex")}`;
    const passHash = hashPassword(crypto5.randomBytes(18).toString("hex"));
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sb = getSupabaseAdmin();
    if (!sb && !isSqliteAvailable()) {
      throw new Error("STORAGE_UNAVAILABLE");
    }
    if (sb) {
      const basePayload = {
        id: userId,
        role: "customer",
        display_name: cleanName,
        email: null,
        phone: null,
        password_hash: passHash,
        city: params.city,
        kyc_status: "Pending",
        liveness_completed: false,
        active_plan_key: "customer-free",
        enquiries_remaining: 2,
        enquiries_total: 2,
        created_at: now
      };
      const attemptWith0005 = await sb.from("users").insert({
        ...basePayload,
        whatsapp_opt_in: false,
        whatsapp_number: "",
        age_confirmed: true,
        platonic_consent: true,
        gender: params.gender || "",
        age: params.age ?? null
      }).select("*").single();
      if (!attemptWith0005.error) {
        return { user: toAuthedUser(attemptWith0005.data) };
      }
      if (isMissingTableOrColumnError(attemptWith0005.error)) {
        const fallbackAttempt = await sb.from("users").insert(basePayload).select("*").single();
        if (fallbackAttempt.error) throw new Error(fallbackAttempt.error.message);
        return { user: toAuthedUser(fallbackAttempt.data) };
      }
      throw new Error(attemptWith0005.error.message);
    }
    const sqliteEmail = `visitor-${userId}@anon.sathi.local`;
    db.prepare(`
      INSERT INTO users (
        id, role, display_name, email, phone, password_hash, city,
        kyc_status, liveness_completed, active_plan_key, enquiries_remaining, enquiries_total,
        whatsapp_opt_in, whatsapp_number, gender, age, created_at
      ) VALUES (?, 'customer', ?, ?, '', ?, ?, 'Pending', 0, 'customer-free', 2, 2, 0, '', ?, ?, ?)
    `).run(userId, cleanName, sqliteEmail, passHash, params.city, params.gender || "", params.age ?? null, now);
    const inserted = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
    return { user: toAuthedUser(inserted) };
  },
  async updateOwnProfile(userId, payload) {
    const cleanWa = payload.whatsappNumber.trim() ? normalizePhone(payload.whatsappNumber) : "";
    const cleanPhotos = payload.photos.filter(Boolean).slice(0, 6);
    const primaryAvatar = payload.avatar.trim() || cleanPhotos[0] || "";
    const normalizedPhotos = primaryAvatar && !cleanPhotos.includes(primaryAvatar) ? [primaryAvatar, ...cleanPhotos].slice(0, 6) : cleanPhotos;
    const sb = getSupabaseAdmin();
    if (sb) {
      const fullUpdate = {
        display_name: payload.displayName.trim(),
        city: payload.city,
        gender: payload.gender,
        age: payload.age ?? null,
        avatar: primaryAvatar,
        photos_json: normalizedPhotos,
        address: payload.address.trim(),
        neighborhood: payload.neighborhood.trim(),
        pincode: payload.pincode.trim(),
        bio: payload.bio.trim(),
        profession: payload.profession.trim(),
        interests_json: payload.interests,
        languages_json: payload.languages,
        looking_for: payload.lookingFor.trim(),
        emergency_contact_name: payload.emergencyContactName.trim(),
        emergency_contact_phone: payload.emergencyContactPhone.trim(),
        legal_name: payload.legalName?.trim() || "",
        pronouns: payload.pronouns?.trim() || "",
        dob: payload.dob?.trim() || null,
        state: payload.state?.trim() || "",
        country: payload.country?.trim() || "India",
        whatsapp_opt_in: payload.whatsappOptIn,
        whatsapp_number: cleanWa
      };
      const attempt = await sb.from("users").update(fullUpdate).eq("id", userId).select("*").maybeSingle();
      if (attempt.error) {
        if (isMissingTableOrColumnError(attempt.error)) {
          throw new Error(
            `Run supabase/migrations/0005 and 0006 in Supabase SQL Editor (${attempt.error.message}).`
          );
        }
        throw new Error(attempt.error.message);
      }
      return attempt.data ? toAuthedUser(attempt.data) : null;
    }
    const exists = db.prepare("SELECT id FROM users WHERE id = ?").get(userId);
    if (!exists) return null;
    db.prepare(`
      UPDATE users SET
        display_name = ?, city = ?, gender = ?, age = ?, avatar = ?, photos_json = ?,
        address = ?, neighborhood = ?, pincode = ?, bio = ?, profession = ?,
        interests_json = ?, languages_json = ?, looking_for = ?,
        emergency_contact_name = ?, emergency_contact_phone = ?,
        legal_name = ?, pronouns = ?, dob = ?, state = ?, country = ?,
        whatsapp_opt_in = ?, whatsapp_number = ?
      WHERE id = ?
    `).run(
      payload.displayName.trim(),
      payload.city,
      payload.gender,
      payload.age ?? null,
      primaryAvatar,
      JSON.stringify(normalizedPhotos),
      payload.address.trim(),
      payload.neighborhood.trim(),
      payload.pincode.trim(),
      payload.bio.trim(),
      payload.profession.trim(),
      JSON.stringify(payload.interests),
      JSON.stringify(payload.languages),
      payload.lookingFor.trim(),
      payload.emergencyContactName.trim(),
      payload.emergencyContactPhone.trim(),
      payload.legalName?.trim() || "",
      payload.pronouns?.trim() || "",
      payload.dob?.trim() || "",
      payload.state?.trim() || "",
      payload.country?.trim() || "India",
      payload.whatsappOptIn ? 1 : 0,
      cleanWa,
      userId
    );
    const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
    return toAuthedUser(updated);
  },
  async updateOwnCredentials(userId, payload) {
    const sb = getSupabaseAdmin();
    let existing;
    if (sb) {
      const { data } = await sb.from("users").select("*").eq("id", userId).maybeSingle();
      existing = data || void 0;
    } else if (isSqliteAvailable()) {
      existing = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
    }
    if (!existing) return { error: "Account not found." };
    const isAnon = isAnonymousRecord(existing);
    if (payload.newPassword && !isAnon && existing.password_hash) {
      if (!payload.currentPassword || !verifyPassword(payload.currentPassword, String(existing.password_hash))) {
        return { error: "Current password is incorrect." };
      }
    }
    const cleanEmail = payload.email !== void 0 ? payload.email.trim().toLowerCase() : void 0;
    const cleanPhone = payload.phone !== void 0 ? payload.phone.trim() ? normalizePhone(payload.phone) : "" : void 0;
    if (sb) {
      if (cleanEmail) {
        const { data: conflict } = await sb.from("users").select("id").ilike("email", cleanEmail).neq("id", userId).maybeSingle();
        if (conflict) return { conflict: "Another account already uses this email." };
      }
      if (cleanPhone) {
        const { data: conflict } = await sb.from("users").select("id").eq("phone", cleanPhone).neq("id", userId).maybeSingle();
        if (conflict) return { conflict: "Another account already uses this mobile number." };
      }
      const patch = {};
      if (cleanEmail !== void 0) patch.email = cleanEmail || null;
      if (cleanPhone !== void 0) {
        patch.phone = cleanPhone || null;
        if (cleanPhone && !existing.whatsapp_number) {
          patch.whatsapp_number = cleanPhone;
        }
      }
      if (payload.newPassword && payload.newPassword.length >= 6) {
        patch.password_hash = hashPassword(payload.newPassword);
      }
      if (Object.keys(patch).length > 0) {
        const { data: updated2, error } = await sb.from("users").update(patch).eq("id", userId).select("*").single();
        if (error) return { error: error.message };
        return { user: toAuthedUser(updated2) };
      }
      return { user: toAuthedUser(existing) };
    }
    const sets = [];
    const vals = [];
    if (cleanEmail !== void 0) {
      if (cleanEmail) {
        const conflict = db.prepare("SELECT id FROM users WHERE LOWER(email) = ? AND id != ?").get(cleanEmail, userId);
        if (conflict) return { conflict: "Another account already uses this email." };
        sets.push("email = ?");
        vals.push(cleanEmail);
      } else {
        sets.push("email = ?");
        vals.push(`visitor-${userId}@anon.sathi.local`);
      }
    }
    if (cleanPhone !== void 0) {
      if (cleanPhone) {
        const others = db.prepare("SELECT id, phone FROM users WHERE id != ?").all(userId);
        if (others.some((u) => u.phone && normalizePhone(u.phone) === cleanPhone)) {
          return { conflict: "Another account already uses this mobile number." };
        }
      }
      sets.push("phone = ?");
      vals.push(cleanPhone);
      if (cleanPhone && !existing.whatsapp_number) {
        sets.push("whatsapp_number = ?");
        vals.push(cleanPhone);
      }
    }
    if (payload.newPassword && payload.newPassword.length >= 6) {
      sets.push("password_hash = ?");
      vals.push(hashPassword(payload.newPassword));
    }
    if (sets.length > 0) {
      db.prepare(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`).run(...vals, userId);
    }
    const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
    return { user: toAuthedUser(updated) };
  },
  async exportUserData(userId) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const [{ data: account2 }, { data: bookings2 }] = await Promise.all([
        sb.from("users").select("id, role, display_name, email, phone, city, kyc_status, created_at").eq("id", userId).maybeSingle(),
        sb.from("bookings").select("id, companion_name, activity_title, venue_name, date_label, status, escrow_amount_inr").eq("customer_id", userId)
      ]);
      return { account: account2, bookings: bookings2 || [] };
    }
    const account = db.prepare("SELECT id, role, display_name, email, phone, city, kyc_status, created_at FROM users WHERE id = ?").get(userId);
    const bookings = db.prepare("SELECT id, companion_name, activity_title, venue_name, date_label, status, escrow_amount FROM bookings WHERE customer_id = ?").all(userId);
    return { account, bookings };
  },
  async countApprovedCompanions() {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { count } = await sb.from("companions").select("id", { count: "exact", head: true }).eq("status", "approved");
      return count ?? INITIAL_COMPANIONS.length;
    }
    if (!isSqliteAvailable()) return INITIAL_COMPANIONS.length;
    return db.prepare(`SELECT COUNT(*) AS count FROM companions WHERE status = 'approved'`).get().count;
  },
  async getApprovedCompanionSlugs() {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb.from("companions").select("slug, created_at").eq("status", "approved");
      return data || [];
    }
    if (!isSqliteAvailable()) {
      const now = (/* @__PURE__ */ new Date()).toISOString();
      return INITIAL_COMPANIONS.map((c) => ({ slug: c.slug, created_at: now }));
    }
    return db.prepare(`SELECT slug, created_at FROM companions WHERE status = 'approved'`).all();
  },
  async listApprovedCompanions() {
    const sb = getSupabaseAdmin();
    if (sb) {
      const [{ data: compRows }, { data: revRows }] = await Promise.all([
        sb.from("companions").select("*").eq("status", "approved").order("vetting_tier", { ascending: false }).order("rating", { ascending: false }),
        sb.from("reviews").select("*").eq("boundary_flagged", false).order("created_at", { ascending: false })
      ]);
      const revMap = /* @__PURE__ */ new Map();
      for (const r of revRows || []) {
        const cid = String(r.companion_id);
        if (!revMap.has(cid)) revMap.set(cid, []);
        revMap.get(cid).push(r);
      }
      if (!compRows || compRows.length === 0) return INITIAL_COMPANIONS;
      return compRows.map(
        (row) => hydrateCompanion(row, revMap.get(String(row.id)) || [], true)
      );
    }
    if (!isSqliteAvailable()) return INITIAL_COMPANIONS;
    const rows = db.prepare(`SELECT * FROM companions WHERE status = 'approved' ORDER BY vetting_tier DESC, rating DESC`).all();
    return rows.map((row) => {
      const revRows = db.prepare(
        `SELECT id, author_name, initials, rating, comment, activity_title, duration_label, created_at
           FROM reviews WHERE companion_id = ? AND boundary_flagged = 0 ORDER BY rowid DESC`
      ).all(String(row.id));
      return hydrateCompanion(row, revRows, false);
    });
  },
  async getApprovedCompanionBySlugOrId(slugOrId) {
    const cleanTarget = slugOrId.trim();
    if (!cleanTarget) return null;
    const sb = getSupabaseAdmin();
    if (sb) {
      let { data: row2 } = await sb.from("companions").select("*").eq("status", "approved").eq("slug", cleanTarget).maybeSingle();
      if (!row2) {
        const byId = await sb.from("companions").select("*").eq("status", "approved").eq("id", cleanTarget).maybeSingle();
        row2 = byId.data;
      }
      if (!row2) {
        return INITIAL_COMPANIONS.find((c) => c.slug === cleanTarget || c.id === cleanTarget) || null;
      }
      const { data: revRows2 } = await sb.from("reviews").select("*").eq("companion_id", row2.id).eq("boundary_flagged", false).order("created_at", { ascending: false });
      return hydrateCompanion(row2, revRows2 || [], true);
    }
    if (!isSqliteAvailable()) {
      return INITIAL_COMPANIONS.find((c) => c.slug === slugOrId || c.id === slugOrId) || null;
    }
    const row = db.prepare(`SELECT * FROM companions WHERE (slug = ? OR id = ?) AND status = 'approved'`).get(slugOrId, slugOrId);
    if (!row) return null;
    const revRows = db.prepare(
      `SELECT id, author_name, initials, rating, comment, activity_title, duration_label, created_at
         FROM reviews WHERE companion_id = ? AND boundary_flagged = 0 ORDER BY rowid DESC`
    ).all(String(row.id));
    return hydrateCompanion(row, revRows, false);
  },
  async createCompanionApplication(ownerUserId, d, baseSlug) {
    const id = `comp-${crypto5.randomBytes(5).toString("hex")}`;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const citySpots = getPublicVenuesForCity(d.city);
    const preferredVenues = citySpots.map((s) => s.name);
    const defaultAvatar = citySpots[0]?.image || JAIPUR_VENUES[0].image;
    const neighborhoodKey = d.neighborhood.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "central-hub";
    const permittedActivities = [
      {
        id: "act-1",
        title: `${d.activities[0]} Meetup`,
        category: d.activities[0],
        icon: "coffee",
        badge: "Verified Public",
        description: d.bio,
        duration: "2 \u2013 3 Hours",
        pace: "Public Venues Only"
      }
    ];
    const availabilityMatrix = [
      {
        slotLabel: "Morning (09:30 AM \u2013 12:30 PM)",
        days: [
          { day: "Fri", dateLabel: "Dec 05", status: "available", startTime: "09:30 AM" },
          { day: "Sat", dateLabel: "Dec 06", status: "available", startTime: "09:30 AM" },
          { day: "Sun", dateLabel: "Dec 07", status: "available", startTime: "09:30 AM" }
        ]
      }
    ];
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: slugExists2 } = await sb.from("companions").select("id").eq("slug", baseSlug).maybeSingle();
      const slug2 = slugExists2 ? `${baseSlug}-${id.slice(-4)}` : baseSlug;
      const { data: created, error } = await sb.from("companions").insert({
        id,
        slug: slug2,
        owner_user_id: ownerUserId,
        status: "pending_review",
        is_demo: false,
        is_sponsored: false,
        accepting_bookings: true,
        name: d.name,
        age: d.age,
        tagline: d.tagline,
        city: d.city,
        neighborhood: `${d.neighborhood}, ${d.city}`,
        neighborhood_key: neighborhoodKey,
        rating: 5,
        review_count: 0,
        hourly_rate_inr: d.hourlyRate,
        min_hours: 2,
        vetting_tier: 2,
        verification_label: "DigiLocker Pending Review",
        languages: d.languages,
        bio: d.bio,
        extended_bio: d.bio,
        interests_json: d.activities.map((a) => `\u2728 ${a}`),
        activities_json: d.activities,
        activity_categories_json: d.activities,
        preferred_venues_json: preferredVenues,
        avatar: defaultAvatar,
        avatar_alt: `Verified applicant portrait for ${d.name}`,
        available_today: d.availableToday,
        weekend_only: false,
        member_since: "Nov 2026",
        completion_rate: "New Applicant",
        avg_response: "~20 Minutes",
        public_spots_json: citySpots,
        permitted_activities_json: permittedActivities,
        availability_matrix_json: availabilityMatrix,
        created_at: now
      }).select("*").single();
      if (error) throw new Error(error.message);
      return hydrateCompanion(created, [], true);
    }
    const slugExists = db.prepare("SELECT id FROM companions WHERE slug = ?").get(baseSlug);
    const slug = slugExists ? `${baseSlug}-${id.slice(-4)}` : baseSlug;
    db.prepare(`
      INSERT INTO companions (
        id, slug, owner_user_id, status, is_demo, is_sponsored, accepting_bookings,
        name, age, tagline, city, neighborhood, neighborhood_key, rating, review_count,
        hourly_rate, min_hours, vetting_tier, verification_label, languages_json,
        bio, extended_bio, interests_json, activities_json, activity_categories_json,
        preferred_venues_json, avatar, avatar_alt, available_today, weekend_only,
        member_since, completion_rate, avg_response, public_spots_json,
        permitted_activities_json, availability_matrix_json, created_at
      ) VALUES (?, ?, ?, 'pending_review', 0, 0, 1, ?, ?, ?, ?, ?, ?, 5.0, 0, ?, 2, 2, 'DigiLocker Pending Review', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'Nov 2026', 'New Applicant', '~20 Minutes', ?, ?, ?, ?)
    `).run(
      id,
      slug,
      ownerUserId,
      d.name,
      d.age,
      d.tagline,
      d.city,
      `${d.neighborhood}, ${d.city}`,
      neighborhoodKey,
      d.hourlyRate,
      JSON.stringify(d.languages),
      d.bio,
      d.bio,
      JSON.stringify(d.activities.map((a) => `\u2728 ${a}`)),
      JSON.stringify(d.activities),
      JSON.stringify(d.activities),
      JSON.stringify(preferredVenues),
      defaultAvatar,
      `Verified applicant portrait for ${d.name}`,
      d.availableToday ? 1 : 0,
      JSON.stringify(citySpots),
      JSON.stringify(permittedActivities),
      JSON.stringify(availabilityMatrix),
      now
    );
    const createdRow = db.prepare("SELECT * FROM companions WHERE id = ?").get(id);
    return hydrateCompanion(createdRow, [], false);
  },
  async toggleSavedCompanion(userId, compId) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: exists2 } = await sb.from("saved_profiles").select("companion_id").eq("user_id", userId).eq("companion_id", compId).maybeSingle();
      if (exists2) {
        await sb.from("saved_profiles").delete().eq("user_id", userId).eq("companion_id", compId);
      } else {
        await sb.from("saved_profiles").insert({
          user_id: userId,
          companion_id: compId,
          created_at: (/* @__PURE__ */ new Date()).toISOString()
        });
      }
      const { data: allSaved2 } = await sb.from("saved_profiles").select("companion_id").eq("user_id", userId);
      return (allSaved2 || []).map((r) => String(r.companion_id));
    }
    const exists = db.prepare("SELECT companion_id FROM saved_profiles WHERE user_id = ? AND companion_id = ?").get(userId, compId);
    if (exists) {
      db.prepare("DELETE FROM saved_profiles WHERE user_id = ? AND companion_id = ?").run(userId, compId);
    } else {
      db.prepare(
        "INSERT INTO saved_profiles (user_id, companion_id, created_at) VALUES (?, ?, ?)"
      ).run(userId, compId, (/* @__PURE__ */ new Date()).toISOString());
    }
    const allSaved = db.prepare("SELECT companion_id FROM saved_profiles WHERE user_id = ?").all(userId);
    return allSaved.map((r) => r.companion_id);
  },
  async getOwnedCompanionIds(userId) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb.from("companions").select("id").eq("owner_user_id", userId);
      return (data || []).map((r) => String(r.id)).filter(Boolean);
    }
    if (!isSqliteAvailable()) return [];
    const rows = db.prepare("SELECT id FROM companions WHERE owner_user_id = ?").all(userId);
    return rows.map((r) => String(r.id)).filter(Boolean);
  },
  async listBookingsForUser(user) {
    const ownedCompIds = await this.getOwnedCompanionIds(user.id);
    const compMatchIds = Array.from(/* @__PURE__ */ new Set([user.id, ...ownedCompIds])).filter(
      (id) => /^[A-Za-z0-9_-]+$/.test(id)
    );
    const sb = getSupabaseAdmin();
    if (sb) {
      const query = sb.from("bookings").select("*").order("created_at", { ascending: false });
      const { data: rows2 } = user.role === "admin" || user.role === "moderator" ? await query : compMatchIds.length > 0 ? await query.or(
        `customer_id.eq.${user.id},companion_id.in.(${compMatchIds.join(",")})`
      ) : await query.eq("customer_id", user.id);
      return (rows2 || []).map((r) => hydrateBooking(r, true));
    }
    const rows = user.role === "admin" || user.role === "moderator" ? db.prepare("SELECT * FROM bookings ORDER BY created_at DESC").all() : db.prepare(
      `SELECT * FROM bookings WHERE customer_id = ? OR companion_id IN (${compMatchIds.map(() => "?").join(",")}) ORDER BY rowid DESC`
    ).all(user.id, ...compMatchIds);
    return rows.map((r) => hydrateBooking(r, false));
  },
  async getBookingByIdempotencyKey(key) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb.from("bookings").select("id").eq("idempotency_key", key).maybeSingle();
      return data ? { id: String(data.id) } : null;
    }
    const row = db.prepare("SELECT id FROM bookings WHERE idempotency_key = ?").get(key);
    return row || null;
  },
  async getApprovedCompanionRow(companionId) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb.from("companions").select("id, owner_user_id, name, tagline, avatar, city, neighborhood, rating, review_count, hourly_rate_inr").eq("id", companionId).eq("status", "approved").maybeSingle();
      if (!data) return null;
      return {
        id: String(data.id),
        ownerUserId: data.owner_user_id ? String(data.owner_user_id) : void 0,
        name: String(data.name),
        tagline: String(data.tagline),
        avatar: String(data.avatar),
        city: String(data.city),
        neighborhood: String(data.neighborhood),
        rating: Number(data.rating),
        reviewCount: Number(data.review_count),
        hourlyRate: Number(data.hourly_rate_inr)
      };
    }
    const row = db.prepare(`SELECT * FROM companions WHERE id = ? AND status = 'approved'`).get(companionId);
    if (!row) return null;
    return {
      id: String(row.id),
      ownerUserId: row.owner_user_id ? String(row.owner_user_id) : void 0,
      name: String(row.name),
      tagline: String(row.tagline),
      avatar: String(row.avatar),
      city: String(row.city),
      neighborhood: String(row.neighborhood),
      rating: Number(row.rating),
      reviewCount: Number(row.review_count),
      hourlyRate: Number(row.hourly_rate)
    };
  },
  async createBooking(params) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const timeRange = `${params.startTime} (+${params.durationHours} hrs)`;
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: activeRows } = await sb.from("bookings").select("companion_id, date_label, time_range, status").eq("companion_id", params.companion.id);
      const overlap = hasBookingOverlap(
        (activeRows || []).map((b) => ({
          companionId: String(b.companion_id),
          dateLabel: String(b.date_label),
          timeRange: String(b.time_range),
          status: b.status
        })),
        {
          companionId: params.companion.id,
          dateLabel: params.dateLabel,
          startTime: params.startTime
        }
      );
      if (overlap) return { overlap: true };
      const { error } = await sb.from("bookings").insert({
        id: params.bookingId,
        customer_id: params.customerId,
        companion_id: params.companion.id,
        companion_name: params.companion.name,
        companion_role: params.companion.tagline,
        companion_avatar: params.companion.avatar,
        companion_rating: params.companion.rating,
        companion_walks: params.companion.reviewCount,
        activity_title: params.activityTitle,
        venue_name: params.venueName,
        venue_area: params.companion.neighborhood,
        date_label: params.dateLabel,
        time_range: timeRange,
        duration_hours: Math.round(params.durationHours),
        base_fee_inr: params.quote.baseFee,
        platform_fee_inr: params.quote.platformFee,
        gst_fee_inr: params.quote.gstFee,
        escrow_amount_inr: params.quote.totalEscrow,
        payment_method: params.paymentMethod,
        payment_status: params.paymentStatus,
        status: "upcoming",
        remaining_minutes: null,
        coordinates: null,
        reviewed: false,
        idempotency_key: params.idempotencyKey || `${params.bookingId}-${Date.now()}`,
        created_at: now
      });
      if (error) throw new Error(error.message);
      await sb.from("booking_events").insert({
        id: `bev-${Date.now()}`,
        booking_id: params.bookingId,
        actor_user_id: params.customerId,
        event_type: "BOOKING_CREATED",
        note: params.disclosure,
        created_at: now
      });
      const { data: u } = await sb.from("users").select("enquiries_remaining").eq("id", params.customerId).maybeSingle();
      if (u) {
        await sb.from("users").update({ enquiries_remaining: Math.max(0, Number(u.enquiries_remaining) - 1) }).eq("id", params.customerId);
      }
      return {
        booking: {
          id: params.bookingId,
          customerId: params.customerId,
          companionId: params.companion.id,
          companionName: params.companion.name,
          companionRole: params.companion.tagline,
          companionAvatar: params.companion.avatar,
          companionRating: params.companion.rating,
          companionWalks: params.companion.reviewCount,
          activityTitle: params.activityTitle,
          venueName: params.venueName,
          venueArea: params.companion.neighborhood,
          dateLabel: params.dateLabel,
          timeRange,
          durationHours: params.durationHours,
          escrowAmount: params.quote.totalEscrow,
          paymentMethod: params.paymentMethod,
          paymentStatus: params.paymentStatus,
          status: "upcoming",
          reviewed: false
        }
      };
    }
    db.exec("BEGIN IMMEDIATE");
    try {
      const activeForCompanion = db.prepare("SELECT companion_id, date_label, time_range, status FROM bookings WHERE companion_id = ?").all(params.companion.id);
      const overlap = hasBookingOverlap(
        activeForCompanion.map((b) => ({
          companionId: b.companion_id,
          dateLabel: b.date_label,
          timeRange: b.time_range,
          status: b.status
        })),
        {
          companionId: params.companion.id,
          dateLabel: params.dateLabel,
          startTime: params.startTime
        }
      );
      if (overlap) {
        db.exec("ROLLBACK");
        return { overlap: true };
      }
      db.prepare(`
        INSERT INTO bookings (
          id, customer_id, companion_id, companion_name, companion_role, companion_avatar,
          companion_rating, companion_walks, activity_title, venue_name, venue_area,
          date_label, time_range, duration_hours, base_fee, platform_fee, gst_fee,
          escrow_amount, payment_method, payment_status, status, remaining_minutes,
          coordinates, reviewed, idempotency_key, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'upcoming', NULL, NULL, 0, ?, ?)
      `).run(
        params.bookingId,
        params.customerId,
        params.companion.id,
        params.companion.name,
        params.companion.tagline,
        params.companion.avatar,
        params.companion.rating,
        params.companion.reviewCount,
        params.activityTitle,
        params.venueName,
        params.companion.neighborhood,
        params.dateLabel,
        timeRange,
        params.durationHours,
        params.quote.baseFee,
        params.quote.platformFee,
        params.quote.gstFee,
        params.quote.totalEscrow,
        params.paymentMethod,
        params.paymentStatus || "authorized_test",
        params.idempotencyKey || `${params.bookingId}-${Date.now()}`,
        now
      );
      db.prepare(
        `INSERT INTO booking_events (id, booking_id, actor_user_id, event_type, note, created_at)
         VALUES (?, ?, ?, 'BOOKING_CREATED', ?, ?)`
      ).run(`bev-${Date.now()}`, params.bookingId, params.customerId, params.disclosure, now);
      db.prepare(
        `UPDATE users SET enquiries_remaining = MAX(0, enquiries_remaining - 1) WHERE id = ?`
      ).run(params.customerId);
      db.exec("COMMIT");
      return {
        booking: {
          id: params.bookingId,
          customerId: params.customerId,
          companionId: params.companion.id,
          companionName: params.companion.name,
          companionRole: params.companion.tagline,
          companionAvatar: params.companion.avatar,
          companionRating: params.companion.rating,
          companionWalks: params.companion.reviewCount,
          activityTitle: params.activityTitle,
          venueName: params.venueName,
          venueArea: params.companion.neighborhood,
          dateLabel: params.dateLabel,
          timeRange,
          durationHours: params.durationHours,
          escrowAmount: params.quote.totalEscrow,
          paymentMethod: params.paymentMethod,
          paymentStatus: params.paymentStatus,
          status: "upcoming",
          reviewed: false
        }
      };
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  },
  async getBookingRow(bookingId) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb.from("bookings").select("*").eq("id", bookingId).maybeSingle();
      return data || void 0;
    }
    return db.prepare("SELECT * FROM bookings WHERE id = ?").get(bookingId);
  },
  async updateBookingTransition(bookingId, current, nextStatus, paymentNext, remainingMinutes, actorId) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const cancelPatch = nextStatus === "cancelled" ? { cancelled_at: now } : {};
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error: upErr } = await sb.from("bookings").update({
        status: nextStatus,
        payment_status: paymentNext,
        remaining_minutes: remainingMinutes,
        ...cancelPatch
      }).eq("id", bookingId);
      if (upErr && isMissingTableOrColumnError(upErr)) {
        await sb.from("bookings").update({
          status: nextStatus,
          payment_status: paymentNext,
          remaining_minutes: remainingMinutes
        }).eq("id", bookingId);
      }
      await sb.from("booking_events").insert({
        id: `bev-${Date.now()}`,
        booking_id: bookingId,
        actor_user_id: actorId,
        event_type: `STATUS_${nextStatus.toUpperCase()}`,
        note: `Transitioned from ${current} to ${nextStatus}`,
        created_at: now
      });
      return;
    }
    db.prepare(
      "UPDATE bookings SET status = ?, payment_status = ?, remaining_minutes = ?, cancelled_at = COALESCE(cancelled_at, ?) WHERE id = ?"
    ).run(
      nextStatus,
      paymentNext,
      remainingMinutes,
      nextStatus === "cancelled" ? now : null,
      bookingId
    );
    db.prepare(
      `INSERT INTO booking_events (id, booking_id, actor_user_id, event_type, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      `bev-${Date.now()}`,
      bookingId,
      actorId,
      `STATUS_${nextStatus.toUpperCase()}`,
      `Transitioned from ${current} to ${nextStatus}`,
      now
    );
  },
  async listMessages() {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb.from("messages").select("*").order("created_at", { ascending: true });
      return (data || []).map((m) => ({
        id: String(m.id),
        bookingId: String(m.booking_id),
        sender: m.sender,
        text: String(m.text),
        time: String(m.time_label),
        status: m.status ? String(m.status) : void 0,
        landmarkImage: m.landmark_image ? resolveCleanMediaUrl(m.landmark_image, STEPWELL_LANDMARK_URL) : void 0,
        landmarkLabel: m.landmark_label ? String(m.landmark_label) : void 0,
        systemTitle: m.system_title ? String(m.system_title) : void 0
      }));
    }
    const rows = db.prepare("SELECT * FROM messages ORDER BY rowid ASC").all();
    return rows.map((m) => ({
      id: String(m.id),
      bookingId: String(m.booking_id),
      sender: m.sender,
      text: String(m.text),
      time: String(m.time_label),
      status: m.status ? String(m.status) : void 0,
      landmarkImage: m.landmark_image ? resolveCleanMediaUrl(m.landmark_image, STEPWELL_LANDMARK_URL) : void 0,
      landmarkLabel: m.landmark_label ? String(m.landmark_label) : void 0,
      systemTitle: m.system_title ? String(m.system_title) : void 0
    }));
  },
  async createMessage(bookingId, userId, text) {
    const id = `msg-${Date.now()}`;
    const timeLabel = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit"
    });
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("messages").insert({
        id,
        booking_id: bookingId,
        sender_user_id: userId,
        sender: "user",
        text: text.trim(),
        time_label: timeLabel,
        status: "sent",
        created_at: now
      });
    } else {
      db.prepare(`
        INSERT INTO messages (id, booking_id, sender_user_id, sender, text, time_label, status, created_at)
        VALUES (?, ?, ?, 'user', ?, ?, 'sent', ?)
      `).run(id, bookingId, userId, text.trim(), timeLabel, now);
    }
    return {
      id,
      bookingId,
      sender: "user",
      text: text.trim(),
      time: timeLabel,
      status: "sent"
    };
  },
  async createReview(params) {
    const reviewId = `rev-${Date.now()}`;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from("reviews").insert({
        id: reviewId,
        booking_id: params.bookingId,
        companion_id: params.companionId,
        author_user_id: params.authorUserId,
        author_name: params.authorName,
        initials: params.initials,
        rating: params.rating,
        tags: params.tags,
        comment: params.comment,
        activity_title: params.activityTitle,
        duration_label: params.durationLabel,
        boundary_flagged: params.boundaryFlagged,
        created_at: now
      });
      if (error) throw new Error("ALREADY_REVIEWED");
      await sb.from("bookings").update({ reviewed: true }).eq("id", params.bookingId);
      const { data: comp } = await sb.from("companions").select("review_count").eq("id", params.companionId).maybeSingle();
      if (comp) {
        await sb.from("companions").update({ review_count: Number(comp.review_count) + 1 }).eq("id", params.companionId);
      }
      if (params.boundaryFlagged) {
        await sb.from("support_tickets").insert({
          id: `#ST-${Math.floor(91e3 + Math.random() * 8e3)}`,
          user_id: params.authorUserId,
          category: "Boundary Violation Report",
          booking_ref: params.bookingId,
          description: `Confidential boundary report attached to completed review: ${params.comment}`,
          status: "in_review",
          created_at: now
        });
      }
      return reviewId;
    }
    db.exec("BEGIN IMMEDIATE");
    try {
      db.prepare(`
        INSERT INTO reviews (
          id, booking_id, companion_id, author_user_id, author_name, initials,
          rating, tags_json, comment, activity_title, duration_label, boundary_flagged, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        reviewId,
        params.bookingId,
        params.companionId,
        params.authorUserId,
        params.authorName,
        params.initials,
        params.rating,
        JSON.stringify(params.tags),
        params.comment,
        params.activityTitle,
        params.durationLabel,
        params.boundaryFlagged ? 1 : 0,
        now
      );
      db.prepare("UPDATE bookings SET reviewed = 1 WHERE id = ?").run(params.bookingId);
      db.prepare("UPDATE companions SET review_count = review_count + 1 WHERE id = ?").run(
        params.companionId
      );
      if (params.boundaryFlagged) {
        db.prepare(`
          INSERT INTO support_tickets (id, user_id, category, booking_ref, description, status, created_at)
          VALUES (?, ?, 'Boundary Violation Report', ?, ?, 'in_review', ?)
        `).run(
          `#ST-${Math.floor(91e3 + Math.random() * 8e3)}`,
          params.authorUserId,
          params.bookingId,
          `Confidential boundary report attached to completed review: ${params.comment}`,
          now
        );
      }
      db.exec("COMMIT");
      return reviewId;
    } catch {
      db.exec("ROLLBACK");
      throw new Error("ALREADY_REVIEWED");
    }
  },
  async completeLiveness(userId) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("users").update({ liveness_completed: true, kyc_status: "Under Review" }).eq("id", userId);
      return;
    }
    if (!isSqliteAvailable()) return;
    db.prepare(`UPDATE users SET liveness_completed = 1, kyc_status = 'Under Review' WHERE id = ?`).run(
      userId
    );
  },
  async getIncomingRequest() {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: row2 } = await sb.from("incoming_requests").select("*").limit(1).maybeSingle();
      if (!row2) return null;
      return {
        id: String(row2.id),
        clientName: String(row2.client_name),
        clientAvatar: resolveCleanMediaUrl(
          row2.client_avatar,
          INITIAL_INCOMING_REQUEST.clientAvatar
        ),
        verificationNote: String(row2.verification_note),
        escrowAmount: Number(row2.escrow_amount),
        activityTitle: String(row2.activity_title),
        dateTimeLabel: String(row2.date_time_label),
        durationLabel: String(row2.duration_label),
        venueName: String(row2.venue_name),
        clientNote: String(row2.client_note),
        status: row2.status
      };
    }
    const row = db.prepare("SELECT * FROM incoming_requests LIMIT 1").get();
    if (!row) return null;
    return {
      id: String(row.id),
      clientName: String(row.client_name),
      clientAvatar: resolveCleanMediaUrl(
        row.client_avatar,
        INITIAL_INCOMING_REQUEST.clientAvatar
      ),
      verificationNote: String(row.verification_note),
      escrowAmount: Number(row.escrow_amount),
      activityTitle: String(row.activity_title),
      dateTimeLabel: String(row.date_time_label),
      durationLabel: String(row.duration_label),
      venueName: String(row.venue_name),
      clientNote: String(row.client_note),
      status: row.status
    };
  },
  async decideIncomingRequest(id, status) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("incoming_requests").update({ status }).eq("id", id);
      return;
    }
    db.prepare("UPDATE incoming_requests SET status = ? WHERE id = ?").run(status, id);
  },
  async listActivePlans() {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb.from("subscription_plans").select("*").eq("active", true).order("sort_order", { ascending: true }).order("monthly_price_inr", { ascending: true });
      if (!data || data.length === 0) return INITIAL_SUBSCRIPTION_PLANS;
      return data.map((p) => ({
        key: String(p.key),
        name: String(p.name),
        audience: p.audience,
        monthlyPriceInr: Number(p.monthly_price_inr),
        annualPriceInr: Number(p.annual_price_inr),
        badge: String(p.badge),
        highlighted: Boolean(p.highlighted),
        enquiriesLimit: Number(p.enquiries_limit),
        features: parseJsonField(p.features_json, []),
        active: Boolean(p.active),
        description: p.description ? String(p.description) : void 0,
        commissionNote: p.commission_note ? String(p.commission_note) : void 0,
        sortOrder: Number(p.sort_order ?? 100)
      }));
    }
    if (!isSqliteAvailable()) return INITIAL_SUBSCRIPTION_PLANS;
    const rows = db.prepare("SELECT * FROM subscription_plans WHERE active = 1 ORDER BY COALESCE(sort_order, 100) ASC, monthly_price_inr ASC").all();
    return rows.map((p) => ({
      key: String(p.key),
      name: String(p.name),
      audience: p.audience,
      monthlyPriceInr: Number(p.monthly_price_inr),
      annualPriceInr: Number(p.annual_price_inr),
      badge: String(p.badge),
      highlighted: Boolean(p.highlighted),
      enquiriesLimit: Number(p.enquiries_limit),
      features: parseJsonField(p.features_json, []),
      active: Boolean(p.active),
      description: p.description ? String(p.description) : void 0,
      commissionNote: p.commission_note ? String(p.commission_note) : void 0,
      sortOrder: Number(p.sort_order ?? 100)
    }));
  },
  async switchUserPlan(userId, planKey) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: plan2 } = await sb.from("subscription_plans").select("*").eq("key", planKey).eq("active", true).maybeSingle();
      if (!plan2) return null;
      const limit2 = Number(plan2.enquiries_limit);
      await sb.from("users").update({ active_plan_key: plan2.key, enquiries_remaining: limit2, enquiries_total: limit2 }).eq("id", userId);
      return { planName: String(plan2.name), enquiriesRemaining: limit2, enquiriesTotal: limit2 };
    }
    const plan = db.prepare("SELECT * FROM subscription_plans WHERE key = ? AND active = 1").get(planKey);
    if (!plan) return null;
    const limit = Number(plan.enquiries_limit);
    db.prepare(
      "UPDATE users SET active_plan_key = ?, enquiries_remaining = ?, enquiries_total = ? WHERE id = ?"
    ).run(String(plan.key), limit, limit, userId);
    return { planName: String(plan.name), enquiriesRemaining: limit, enquiriesTotal: limit };
  },
  async recordPaymentEvent(eventId, provider, eventType, summary) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from("payment_provider_events").insert({
        event_id: eventId,
        provider,
        event_type: eventType,
        payload_summary: summary,
        processed_at: now
      });
      return !error;
    }
    try {
      db.prepare(`
        INSERT INTO payment_provider_events (event_id, provider, event_type, payload_summary, processed_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(eventId, provider, eventType, summary, now);
      return true;
    } catch {
      return false;
    }
  },
  async createSupportTicket(params) {
    const ticketId = `#ST-${Math.floor(90400 + Math.random() * 900)}`;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("support_tickets").insert({
        id: ticketId,
        user_id: params.userId || null,
        category: params.category,
        booking_ref: params.bookingRef || null,
        description: params.description,
        status: "open",
        created_at: now
      });
    } else {
      db.prepare(`
        INSERT INTO support_tickets (id, user_id, category, booking_ref, description, status, created_at)
        VALUES (?, ?, ?, ?, ?, 'open', ?)
      `).run(ticketId, params.userId || null, params.category, params.bookingRef || null, params.description, now);
    }
    return {
      id: ticketId,
      category: params.category,
      bookingRef: params.bookingRef,
      description: params.description,
      status: "open",
      createdAt: now
    };
  },
  async listAllUsersAdmin() {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb.from("users").select("*").order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return (data || []).map((row) => toAdminUserRecord(row));
    }
    if (!isSqliteAvailable()) return [];
    const rows = db.prepare("SELECT * FROM users ORDER BY created_at DESC").all();
    return rows.map((row) => toAdminUserRecord(row));
  },
  async createAdminUser(params, actorName) {
    const cleanEmail = params.email?.trim().toLowerCase() || "";
    const cleanPhone = params.phone ? normalizePhone(params.phone) : "";
    const waNumber = params.whatsappNumber ? normalizePhone(params.whatsappNumber) : cleanPhone;
    const cleanPhotos = (params.photos || []).filter(Boolean).slice(0, 6);
    const primaryAvatar = params.avatar?.trim() || cleanPhotos[0] || "";
    const normalizedPhotos = primaryAvatar && !cleanPhotos.includes(primaryAvatar) ? [primaryAvatar, ...cleanPhotos].slice(0, 6) : cleanPhotos;
    const rawPassword = params.password && params.password.length >= 6 ? params.password : crypto5.randomBytes(12).toString("hex");
    const passHash = hashPassword(rawPassword);
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const userId = params.isAnonymous ? `usr-anon-${crypto5.randomBytes(6).toString("hex")}` : `usr-${crypto5.randomBytes(6).toString("hex")}`;
    const sb = getSupabaseAdmin();
    if (sb) {
      if (cleanEmail) {
        const { data: ex } = await sb.from("users").select("id").ilike("email", cleanEmail).maybeSingle();
        if (ex) return { conflict: "A user with this email already exists." };
      }
      if (cleanPhone) {
        const { data: ex } = await sb.from("users").select("id").eq("phone", cleanPhone).maybeSingle();
        if (ex) return { conflict: "A user with this phone number already exists." };
      }
      const basePayload = {
        id: userId,
        role: params.role,
        display_name: params.displayName,
        email: cleanEmail || null,
        phone: cleanPhone || null,
        password_hash: passHash,
        city: params.city,
        kyc_status: params.kycStatus,
        liveness_completed: params.livenessCompleted,
        active_plan_key: params.planKey,
        enquiries_remaining: params.enquiriesRemaining,
        enquiries_total: params.enquiriesTotal,
        created_at: now
      };
      let insertedRow = null;
      const attemptWith0005 = await sb.from("users").insert({
        ...basePayload,
        whatsapp_opt_in: params.whatsappOptIn,
        whatsapp_number: waNumber,
        age_confirmed: true,
        platonic_consent: true,
        gender: params.gender || "",
        age: params.age ?? null,
        avatar: primaryAvatar,
        photos_json: normalizedPhotos,
        address: params.address?.trim() || "",
        neighborhood: params.neighborhood?.trim() || "",
        pincode: params.pincode?.trim() || "",
        bio: params.bio?.trim() || "",
        profession: params.profession?.trim() || "",
        interests_json: params.interests || [],
        languages_json: params.languages || [],
        looking_for: params.lookingFor?.trim() || "",
        emergency_contact_name: params.emergencyContactName?.trim() || "",
        emergency_contact_phone: params.emergencyContactPhone?.trim() || ""
      }).select("*").single();
      if (!attemptWith0005.error) {
        insertedRow = attemptWith0005.data;
      } else if (isMissingTableOrColumnError(attemptWith0005.error)) {
        const fallbackAttempt = await sb.from("users").insert({
          ...basePayload,
          whatsapp_opt_in: params.whatsappOptIn,
          whatsapp_number: waNumber
        }).select("*").single();
        if (fallbackAttempt.error) {
          const coreAttempt = await sb.from("users").insert(basePayload).select("*").single();
          if (coreAttempt.error) throw new Error(coreAttempt.error.message);
          insertedRow = coreAttempt.data;
        } else {
          insertedRow = fallbackAttempt.data;
        }
      } else {
        throw new Error(attemptWith0005.error.message);
      }
      await sb.from("admin_audit_logs").insert({
        id: `aud-${Date.now()}`,
        actor_name: actorName,
        action: "USER_CREATED",
        target_type: "user",
        target_id: userId,
        reason: `Created ${params.role} (${params.displayName})`,
        created_at: now
      });
      return { user: toAdminUserRecord(insertedRow) };
    }
    if (cleanEmail) {
      const ex = db.prepare("SELECT id FROM users WHERE LOWER(email) = ?").get(cleanEmail);
      if (ex) return { conflict: "A user with this email already exists." };
    }
    if (cleanPhone) {
      const existingUsers = db.prepare("SELECT id, phone FROM users").all();
      if (existingUsers.some((u) => u.phone && normalizePhone(u.phone) === cleanPhone)) {
        return { conflict: "A user with this phone number already exists." };
      }
    }
    const sqliteEmail = cleanEmail || (params.isAnonymous ? `visitor-${userId}@anon.sathi.local` : `phone-${cleanPhone.replace(/\D/g, "")}-${userId.slice(-4)}@phone.sathi.local`);
    db.prepare(`
      INSERT INTO users (
        id, role, display_name, email, phone, password_hash, city,
        kyc_status, liveness_completed, active_plan_key, enquiries_remaining, enquiries_total,
        whatsapp_opt_in, whatsapp_number, gender, age, avatar, photos_json,
        address, neighborhood, pincode, bio, profession, interests_json, languages_json,
        looking_for, emergency_contact_name, emergency_contact_phone, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      userId,
      params.role,
      params.displayName,
      sqliteEmail,
      cleanPhone,
      passHash,
      params.city,
      params.kycStatus,
      params.livenessCompleted ? 1 : 0,
      params.planKey,
      params.enquiriesRemaining,
      params.enquiriesTotal,
      params.whatsappOptIn ? 1 : 0,
      waNumber,
      params.gender || "",
      params.age ?? null,
      primaryAvatar,
      JSON.stringify(normalizedPhotos),
      params.address?.trim() || "",
      params.neighborhood?.trim() || "",
      params.pincode?.trim() || "",
      params.bio?.trim() || "",
      params.profession?.trim() || "",
      JSON.stringify(params.interests || []),
      JSON.stringify(params.languages || []),
      params.lookingFor?.trim() || "",
      params.emergencyContactName?.trim() || "",
      params.emergencyContactPhone?.trim() || "",
      now
    );
    db.prepare(
      `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
       VALUES (?, ?, 'USER_CREATED', 'user', ?, ?, ?)`
    ).run(`aud-${Date.now()}`, actorName, userId, `Created ${params.role} (${params.displayName})`, now);
    const row = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
    return { user: toAdminUserRecord(row) };
  },
  async updateAdminUser(id, patch, actorName) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: existing2 } = await sb.from("users").select("*").eq("id", id).maybeSingle();
      if (!existing2) return { notFound: true };
      const updateFields = {};
      if (patch.displayName !== void 0) updateFields.display_name = patch.displayName.trim();
      if (patch.email !== void 0) {
        const cleanEmail = patch.email.trim().toLowerCase();
        if (cleanEmail) {
          const { data: conflict } = await sb.from("users").select("id").ilike("email", cleanEmail).neq("id", id).maybeSingle();
          if (conflict) return { conflict: "Another user already uses that email address." };
        }
        updateFields.email = cleanEmail || null;
      }
      if (patch.phone !== void 0) {
        const cleanPhone = patch.phone.trim() ? normalizePhone(patch.phone) : "";
        if (cleanPhone) {
          const { data: conflict } = await sb.from("users").select("id").eq("phone", cleanPhone).neq("id", id).maybeSingle();
          if (conflict) return { conflict: "Another user already uses that phone number." };
        }
        updateFields.phone = cleanPhone || null;
      }
      if (patch.role !== void 0) updateFields.role = patch.role;
      if (patch.city !== void 0) updateFields.city = patch.city;
      if (patch.gender !== void 0) updateFields.gender = patch.gender;
      if (patch.age !== void 0) updateFields.age = patch.age;
      if (patch.avatar !== void 0) updateFields.avatar = patch.avatar.trim();
      if (patch.photos !== void 0) updateFields.photos_json = patch.photos.filter(Boolean).slice(0, 6);
      if (patch.address !== void 0) updateFields.address = patch.address.trim();
      if (patch.neighborhood !== void 0) updateFields.neighborhood = patch.neighborhood.trim();
      if (patch.pincode !== void 0) updateFields.pincode = patch.pincode.trim();
      if (patch.bio !== void 0) updateFields.bio = patch.bio.trim();
      if (patch.profession !== void 0) updateFields.profession = patch.profession.trim();
      if (patch.interests !== void 0) updateFields.interests_json = patch.interests;
      if (patch.languages !== void 0) updateFields.languages_json = patch.languages;
      if (patch.lookingFor !== void 0) updateFields.looking_for = patch.lookingFor.trim();
      if (patch.emergencyContactName !== void 0) {
        updateFields.emergency_contact_name = patch.emergencyContactName.trim();
      }
      if (patch.emergencyContactPhone !== void 0) {
        updateFields.emergency_contact_phone = patch.emergencyContactPhone.trim();
      }
      if (patch.legalName !== void 0) updateFields.legal_name = patch.legalName.trim();
      if (patch.pronouns !== void 0) updateFields.pronouns = patch.pronouns.trim();
      if (patch.dob !== void 0) updateFields.dob = patch.dob.trim() || null;
      if (patch.state !== void 0) updateFields.state = patch.state.trim();
      if (patch.country !== void 0) updateFields.country = patch.country.trim();
      if (patch.restrictedBooking !== void 0) updateFields.restricted_booking = patch.restrictedBooking;
      if (patch.moderationNote !== void 0) updateFields.moderation_note = patch.moderationNote.trim();
      if (patch.kycStatus !== void 0) updateFields.kyc_status = patch.kycStatus;
      if (patch.livenessCompleted !== void 0) updateFields.liveness_completed = patch.livenessCompleted;
      if (patch.planKey !== void 0) updateFields.active_plan_key = patch.planKey;
      if (patch.enquiriesRemaining !== void 0) updateFields.enquiries_remaining = patch.enquiriesRemaining;
      if (patch.enquiriesTotal !== void 0) updateFields.enquiries_total = patch.enquiriesTotal;
      if (patch.whatsappOptIn !== void 0) updateFields.whatsapp_opt_in = patch.whatsappOptIn;
      if (patch.whatsappNumber !== void 0) {
        updateFields.whatsapp_number = patch.whatsappNumber.trim() ? normalizePhone(patch.whatsappNumber) : "";
      }
      if (patch.isDeleted !== void 0) updateFields.is_deleted = patch.isDeleted;
      if (patch.newPassword && patch.newPassword.length >= 6) {
        updateFields.password_hash = hashPassword(patch.newPassword);
      }
      if (Object.keys(updateFields).length > 0) {
        const { data: updated2, error } = await sb.from("users").update(updateFields).eq("id", id).select("*").single();
        if (error) throw new Error(error.message);
        if (patch.isDeleted === true) {
          await sb.from("sessions").delete().eq("user_id", id);
        }
        await sb.from("admin_audit_logs").insert({
          id: `aud-${Date.now()}`,
          actor_name: actorName,
          action: patch.isDeleted === true ? "USER_SUSPENDED" : "USER_UPDATED",
          target_type: "user",
          target_id: id,
          reason: `Updated fields: ${Object.keys(patch).join(", ")}`,
          created_at: now
        });
        return { user: toAdminUserRecord(updated2) };
      }
      return { user: toAdminUserRecord(existing2) };
    }
    const existing = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
    if (!existing) return { notFound: true };
    const sets = [];
    const values = [];
    if (patch.displayName !== void 0) {
      sets.push("display_name = ?");
      values.push(patch.displayName.trim());
    }
    if (patch.email !== void 0) {
      const cleanEmail = patch.email.trim().toLowerCase();
      if (cleanEmail) {
        const conflict = db.prepare("SELECT id FROM users WHERE LOWER(email) = ? AND id != ?").get(cleanEmail, id);
        if (conflict) return { conflict: "Another user already uses that email address." };
        sets.push("email = ?");
        values.push(cleanEmail);
      } else {
        sets.push("email = ?");
        values.push(`visitor-${id}@anon.sathi.local`);
      }
    }
    if (patch.phone !== void 0) {
      const cleanPhone = patch.phone.trim() ? normalizePhone(patch.phone) : "";
      if (cleanPhone) {
        const rows = db.prepare("SELECT id, phone FROM users WHERE id != ?").all(id);
        if (rows.some((u) => u.phone && normalizePhone(u.phone) === cleanPhone)) {
          return { conflict: "Another user already uses that phone number." };
        }
      }
      sets.push("phone = ?");
      values.push(cleanPhone);
    }
    if (patch.role !== void 0) {
      sets.push("role = ?");
      values.push(patch.role);
    }
    if (patch.city !== void 0) {
      sets.push("city = ?");
      values.push(patch.city);
    }
    if (patch.gender !== void 0) {
      sets.push("gender = ?");
      values.push(patch.gender);
    }
    if (patch.age !== void 0) {
      sets.push("age = ?");
      values.push(patch.age);
    }
    if (patch.avatar !== void 0) {
      sets.push("avatar = ?");
      values.push(patch.avatar.trim());
    }
    if (patch.photos !== void 0) {
      sets.push("photos_json = ?");
      values.push(JSON.stringify(patch.photos.filter(Boolean).slice(0, 6)));
    }
    if (patch.address !== void 0) {
      sets.push("address = ?");
      values.push(patch.address.trim());
    }
    if (patch.neighborhood !== void 0) {
      sets.push("neighborhood = ?");
      values.push(patch.neighborhood.trim());
    }
    if (patch.pincode !== void 0) {
      sets.push("pincode = ?");
      values.push(patch.pincode.trim());
    }
    if (patch.bio !== void 0) {
      sets.push("bio = ?");
      values.push(patch.bio.trim());
    }
    if (patch.profession !== void 0) {
      sets.push("profession = ?");
      values.push(patch.profession.trim());
    }
    if (patch.interests !== void 0) {
      sets.push("interests_json = ?");
      values.push(JSON.stringify(patch.interests));
    }
    if (patch.languages !== void 0) {
      sets.push("languages_json = ?");
      values.push(JSON.stringify(patch.languages));
    }
    if (patch.lookingFor !== void 0) {
      sets.push("looking_for = ?");
      values.push(patch.lookingFor.trim());
    }
    if (patch.emergencyContactName !== void 0) {
      sets.push("emergency_contact_name = ?");
      values.push(patch.emergencyContactName.trim());
    }
    if (patch.emergencyContactPhone !== void 0) {
      sets.push("emergency_contact_phone = ?");
      values.push(patch.emergencyContactPhone.trim());
    }
    if (patch.kycStatus !== void 0) {
      sets.push("kyc_status = ?");
      values.push(patch.kycStatus);
    }
    if (patch.livenessCompleted !== void 0) {
      sets.push("liveness_completed = ?");
      values.push(patch.livenessCompleted ? 1 : 0);
    }
    if (patch.planKey !== void 0) {
      sets.push("active_plan_key = ?");
      values.push(patch.planKey);
    }
    if (patch.enquiriesRemaining !== void 0) {
      sets.push("enquiries_remaining = ?");
      values.push(patch.enquiriesRemaining);
    }
    if (patch.enquiriesTotal !== void 0) {
      sets.push("enquiries_total = ?");
      values.push(patch.enquiriesTotal);
    }
    if (patch.whatsappOptIn !== void 0) {
      sets.push("whatsapp_opt_in = ?");
      values.push(patch.whatsappOptIn ? 1 : 0);
    }
    if (patch.whatsappNumber !== void 0) {
      sets.push("whatsapp_number = ?");
      values.push(patch.whatsappNumber.trim() ? normalizePhone(patch.whatsappNumber) : "");
    }
    if (patch.isDeleted !== void 0) {
      sets.push("is_deleted = ?");
      values.push(patch.isDeleted ? 1 : 0);
    }
    if (patch.newPassword && patch.newPassword.length >= 6) {
      sets.push("password_hash = ?");
      values.push(hashPassword(patch.newPassword));
    }
    if (sets.length > 0) {
      db.prepare(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`).run(...values, id);
      if (patch.isDeleted === true) {
        db.prepare("DELETE FROM sessions WHERE user_id = ?").run(id);
      }
      db.prepare(
        `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
         VALUES (?, ?, ?, 'user', ?, ?, ?)`
      ).run(
        `aud-${Date.now()}`,
        actorName,
        patch.isDeleted === true ? "USER_SUSPENDED" : "USER_UPDATED",
        id,
        `Updated fields: ${Object.keys(patch).join(", ")}`,
        now
      );
    }
    const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
    return { user: toAdminUserRecord(updated) };
  },
  async deleteAdminUser(id, hardDelete, actorName) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: existing2 } = await sb.from("users").select("id").eq("id", id).maybeSingle();
      if (!existing2) return false;
      await sb.from("sessions").delete().eq("user_id", id);
      if (hardDelete) {
        await sb.from("users").delete().eq("id", id);
      } else {
        await sb.from("users").update({ is_deleted: true }).eq("id", id);
      }
      await sb.from("admin_audit_logs").insert({
        id: `aud-${Date.now()}`,
        actor_name: actorName,
        action: hardDelete ? "USER_DELETED_PERMANENT" : "USER_SUSPENDED",
        target_type: "user",
        target_id: id,
        reason: hardDelete ? "Permanently deleted by Admin" : "Suspended by Admin",
        created_at: now
      });
      return true;
    }
    const existing = db.prepare("SELECT id FROM users WHERE id = ?").get(id);
    if (!existing) return false;
    db.prepare("DELETE FROM sessions WHERE user_id = ?").run(id);
    if (hardDelete) {
      db.prepare("DELETE FROM users WHERE id = ?").run(id);
    } else {
      db.prepare("UPDATE users SET is_deleted = 1 WHERE id = ?").run(id);
    }
    db.prepare(
      `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
       VALUES (?, ?, ?, 'user', ?, ?, ?)`
    ).run(
      `aud-${Date.now()}`,
      actorName,
      hardDelete ? "USER_DELETED_PERMANENT" : "USER_SUSPENDED",
      id,
      hardDelete ? "Permanently deleted by Admin" : "Suspended by Admin",
      now
    );
    return true;
  },
  async getAdminOverview() {
    const sb = getSupabaseAdmin();
    if (sb) {
      const [
        { data: compRows },
        { data: revRows },
        { data: bookingRows },
        { data: ticketRows },
        { data: auditRows },
        { data: userRows2 },
        ordersRes,
        refundsRes,
        reportsRes
      ] = await Promise.all([
        sb.from("companions").select("*").order("created_at", { ascending: false }),
        sb.from("reviews").select("*").eq("boundary_flagged", false),
        sb.from("bookings").select("*").order("created_at", { ascending: false }),
        sb.from("support_tickets").select("*").order("created_at", { ascending: false }),
        sb.from("admin_audit_logs").select("*").order("created_at", { ascending: false }).limit(50),
        sb.from("users").select("*").order("created_at", { ascending: false }),
        sb.from("payment_orders").select("*").order("created_at", { ascending: false }).limit(100),
        sb.from("refund_records").select("*").order("created_at", { ascending: false }).limit(100),
        sb.from("user_reports").select("*").order("created_at", { ascending: false }).limit(100)
      ]);
      const revMap = /* @__PURE__ */ new Map();
      for (const r of revRows || []) {
        const cid = String(r.companion_id);
        if (!revMap.has(cid)) revMap.set(cid, []);
        revMap.get(cid).push(r);
      }
      const allCompanions2 = (compRows || []).map(
        (c) => hydrateCompanion(c, revMap.get(String(c.id)) || [], true)
      );
      const users2 = (userRows2 || []).map((u) => toAdminUserRecord(u));
      const allBookings2 = bookingRows || [];
      const orders2 = !ordersRes.error && ordersRes.data ? ordersRes.data : [];
      const refunds2 = !refundsRes.error && refundsRes.data ? refundsRes.data : [];
      const reports2 = !reportsRes.error && reportsRes.data ? reportsRes.data : [];
      const capturedRevenueInr2 = orders2.filter((o) => o.status === "captured" || o.status === "settled").reduce((acc, o) => acc + Number(o.amount_inr || 0), 0);
      return {
        metrics: {
          totalUsers: users2.filter((u) => !u.isDeleted).length,
          totalCustomers: users2.filter((u) => !u.isDeleted && u.role === "customer").length,
          suspendedUsers: users2.filter((u) => u.isDeleted).length,
          approvedCompanions: allCompanions2.filter((c) => c.status === "approved").length,
          pendingCompanions: allCompanions2.filter((c) => c.status === "pending_review").length,
          totalBookings: allBookings2.length,
          activeBookings: allBookings2.filter((b) => b.status === "live" || b.status === "upcoming").length,
          completedBookings: allBookings2.filter((b) => b.status === "past").length,
          cancelledBookings: allBookings2.filter((b) => b.status === "cancelled").length,
          pendingPayments: orders2.filter(
            (o) => o.status === "pending" || o.status === "pending_verification" || o.status === "created"
          ).length,
          capturedRevenueInr: capturedRevenueInr2,
          totalRefunds: refunds2.length,
          openTickets: (ticketRows || []).filter((t) => t.status !== "resolved").length,
          openReports: reports2.filter((r) => r.status === "open" || r.status === "under_review").length
        },
        users: users2,
        companions: allCompanions2,
        bookings: allBookings2,
        paymentOrders: orders2.map(hydratePaymentOrder),
        refunds: refunds2.map(hydrateRefundRecord),
        reports: reports2.map(hydrateReportRecord),
        tickets: (ticketRows || []).map((t) => ({
          id: String(t.id),
          category: String(t.category),
          bookingRef: t.booking_ref ? String(t.booking_ref) : void 0,
          description: String(t.description),
          status: t.status,
          createdAt: String(t.created_at)
        })),
        auditLogs: (auditRows || []).map((a) => ({
          id: String(a.id),
          actorName: String(a.actor_name),
          action: String(a.action),
          targetType: String(a.target_type),
          targetId: String(a.target_id),
          reason: String(a.reason),
          createdAt: String(a.created_at)
        }))
      };
    }
    const allCompanions = db.prepare("SELECT * FROM companions ORDER BY created_at DESC").all().map((row) => {
      const revRows = db.prepare(
        `SELECT id, author_name, initials, rating, comment, activity_title, duration_label, created_at
           FROM reviews WHERE companion_id = ? AND boundary_flagged = 0 ORDER BY rowid DESC`
      ).all(String(row.id));
      return hydrateCompanion(row, revRows, false);
    });
    const allBookings = db.prepare("SELECT * FROM bookings ORDER BY created_at DESC").all();
    const tickets = db.prepare("SELECT * FROM support_tickets ORDER BY created_at DESC").all();
    const auditLogs = db.prepare("SELECT * FROM admin_audit_logs ORDER BY created_at DESC LIMIT 50").all();
    const userRows = db.prepare("SELECT * FROM users ORDER BY created_at DESC").all();
    const users = userRows.map((u) => toAdminUserRecord(u));
    const orders = db.prepare("SELECT * FROM payment_orders ORDER BY created_at DESC LIMIT 100").all();
    const refunds = db.prepare("SELECT * FROM refund_records ORDER BY created_at DESC LIMIT 100").all();
    const reports = db.prepare("SELECT * FROM user_reports ORDER BY created_at DESC LIMIT 100").all();
    const capturedRevenueInr = orders.filter((o) => o.status === "captured" || o.status === "settled").reduce((acc, o) => acc + Number(o.amount_inr || 0), 0);
    return {
      metrics: {
        totalUsers: users.filter((u) => !u.isDeleted).length,
        totalCustomers: users.filter((u) => !u.isDeleted && u.role === "customer").length,
        suspendedUsers: users.filter((u) => u.isDeleted).length,
        approvedCompanions: allCompanions.filter((c) => c.status === "approved").length,
        pendingCompanions: allCompanions.filter((c) => c.status === "pending_review").length,
        totalBookings: allBookings.length,
        activeBookings: allBookings.filter((b) => b.status === "live" || b.status === "upcoming").length,
        completedBookings: allBookings.filter((b) => b.status === "past").length,
        cancelledBookings: allBookings.filter((b) => b.status === "cancelled").length,
        pendingPayments: orders.filter(
          (o) => o.status === "pending" || o.status === "pending_verification" || o.status === "created"
        ).length,
        capturedRevenueInr,
        totalRefunds: refunds.length,
        openTickets: tickets.filter((t) => t.status !== "resolved").length,
        openReports: reports.filter((r) => r.status === "open" || r.status === "under_review").length
      },
      users,
      companions: allCompanions,
      bookings: allBookings,
      paymentOrders: orders.map(hydratePaymentOrder),
      refunds: refunds.map(hydrateRefundRecord),
      reports: reports.map(hydrateReportRecord),
      tickets: tickets.map((t) => ({
        id: String(t.id),
        category: String(t.category),
        bookingRef: t.booking_ref ? String(t.booking_ref) : void 0,
        description: String(t.description),
        status: t.status,
        createdAt: String(t.created_at)
      })),
      auditLogs: auditLogs.map((a) => ({
        id: String(a.id),
        actorName: String(a.actor_name),
        action: String(a.action),
        targetType: String(a.target_type),
        targetId: String(a.target_id),
        reason: String(a.reason),
        createdAt: String(a.created_at)
      }))
    };
  },
  async moderateCompanion(id, status, reason, actorName) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: exists2 } = await sb.from("companions").select("id, owner_user_id, name").eq("id", id).maybeSingle();
      if (!exists2) return { ok: false };
      await sb.from("companions").update({ status }).eq("id", id);
      await sb.from("admin_audit_logs").insert({
        id: `aud-${Date.now()}`,
        actor_name: actorName,
        action: `MODERATION_${status.toUpperCase()}`,
        target_type: "companion",
        target_id: id,
        reason,
        created_at: now
      });
      return {
        ok: true,
        ownerUserId: exists2.owner_user_id ? String(exists2.owner_user_id) : void 0,
        name: exists2.name ? String(exists2.name) : void 0
      };
    }
    const exists = db.prepare("SELECT id, owner_user_id, name FROM companions WHERE id = ?").get(id);
    if (!exists) return { ok: false };
    db.prepare("UPDATE companions SET status = ? WHERE id = ?").run(status, id);
    db.prepare(
      `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
       VALUES (?, ?, ?, 'companion', ?, ?, ?)`
    ).run(`aud-${Date.now()}`, actorName, `MODERATION_${status.toUpperCase()}`, id, reason, now);
    return {
      ok: true,
      ownerUserId: exists.owner_user_id ? String(exists.owner_user_id) : void 0,
      name: exists.name ? String(exists.name) : void 0
    };
  },
  async resolveTicket(id, actorName) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("support_tickets").update({ status: "resolved" }).eq("id", id);
      await sb.from("admin_audit_logs").insert({
        id: `aud-${Date.now()}`,
        actor_name: actorName,
        action: "TICKET_RESOLVED",
        target_type: "support_ticket",
        target_id: id,
        reason: "Resolved by moderation desk",
        created_at: now
      });
      return;
    }
    db.prepare(`UPDATE support_tickets SET status = 'resolved' WHERE id = ?`).run(id);
    db.prepare(
      `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
       VALUES (?, ?, 'TICKET_RESOLVED', 'support_ticket', ?, 'Resolved by moderation desk', ?)`
    ).run(`aud-${Date.now()}`, actorName, id, now);
  },
  async getMyCompanionProfile(userId) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: row2 } = await sb.from("companions").select("*").eq("owner_user_id", userId).order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (!row2) return null;
      const { data: revs2 } = await sb.from("reviews").select("*").eq("companion_id", String(row2.id)).eq("boundary_flagged", false);
      return hydrateCompanion(row2, revs2 || [], true);
    }
    const row = db.prepare("SELECT * FROM companions WHERE owner_user_id = ? ORDER BY created_at DESC LIMIT 1").get(userId);
    if (!row) return null;
    const revs = db.prepare("SELECT * FROM reviews WHERE companion_id = ? AND boundary_flagged = 0 ORDER BY rowid DESC").all(String(row.id));
    return hydrateCompanion(row, revs, false);
  },
  async updateMyCompanionProfile(userId, patch) {
    const existing = await this.getMyCompanionProfile(userId);
    if (!existing) return null;
    const sb = getSupabaseAdmin();
    if (sb) {
      const updates = {};
      if (patch.acceptingBookings !== void 0) updates.accepting_bookings = patch.acceptingBookings;
      if (patch.availableToday !== void 0) updates.available_today = patch.availableToday;
      if (patch.weekendOnly !== void 0) updates.weekend_only = patch.weekendOnly;
      if (patch.hourlyRate !== void 0) updates.hourly_rate_inr = patch.hourlyRate;
      if (patch.tagline !== void 0) updates.tagline = patch.tagline;
      if (patch.bio !== void 0) updates.bio = patch.bio;
      if (patch.extendedBio !== void 0) updates.extended_bio = patch.extendedBio;
      if (patch.city !== void 0) updates.city = patch.city;
      if (Object.keys(updates).length > 0) {
        await sb.from("companions").update(updates).eq("id", existing.id);
      }
      return this.getMyCompanionProfile(userId);
    }
    const cols = [];
    const vals = [];
    if (patch.acceptingBookings !== void 0) {
      cols.push("accepting_bookings = ?");
      vals.push(patch.acceptingBookings ? 1 : 0);
    }
    if (patch.availableToday !== void 0) {
      cols.push("available_today = ?");
      vals.push(patch.availableToday ? 1 : 0);
    }
    if (patch.weekendOnly !== void 0) {
      cols.push("weekend_only = ?");
      vals.push(patch.weekendOnly ? 1 : 0);
    }
    if (patch.hourlyRate !== void 0) {
      cols.push("hourly_rate = ?");
      vals.push(patch.hourlyRate);
    }
    if (patch.tagline !== void 0) {
      cols.push("tagline = ?");
      vals.push(patch.tagline);
    }
    if (patch.bio !== void 0) {
      cols.push("bio = ?");
      vals.push(patch.bio);
    }
    if (patch.extendedBio !== void 0) {
      cols.push("extended_bio = ?");
      vals.push(patch.extendedBio);
    }
    if (patch.city !== void 0) {
      cols.push("city = ?");
      vals.push(patch.city);
    }
    if (cols.length > 0) {
      db.prepare(`UPDATE companions SET ${cols.join(", ")} WHERE id = ?`).run(...vals, existing.id);
    }
    return this.getMyCompanionProfile(userId);
  },
  // ---------------- AUTHORITATIVE PAYMENTS, WEBHOOKS & REFUNDS ----------------
  async recordPaymentOrder(params) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from("payment_orders").insert({
        order_id: params.orderId,
        provider: params.provider,
        booking_id: params.bookingId || null,
        user_id: params.userId,
        product_type: params.productType,
        plan_key: params.planKey || "",
        amount_inr: params.amountInr,
        currency: "INR",
        status: params.status,
        provider_order_id: params.providerOrderId || "",
        upi_ref: params.upiRef || "",
        receipt_url: params.receiptUrl || "",
        created_at: now,
        updated_at: now
      });
      if (error && !isMissingTableOrColumnError(error)) {
        throw new Error(error.message);
      }
    } else if (isSqliteAvailable()) {
      db.prepare(`
        INSERT OR REPLACE INTO payment_orders (
          order_id, provider, booking_id, user_id, product_type, plan_key, amount_inr, currency,
          status, provider_order_id, upi_ref, receipt_url, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'INR', ?, ?, ?, ?, ?, ?)
      `).run(
        params.orderId,
        params.provider,
        params.bookingId || null,
        params.userId,
        params.productType,
        params.planKey || "",
        params.amountInr,
        params.status,
        params.providerOrderId || "",
        params.upiRef || "",
        params.receiptUrl || "",
        now,
        now
      );
    }
    return {
      orderId: params.orderId,
      provider: params.provider,
      bookingId: params.bookingId,
      userId: params.userId,
      productType: params.productType,
      planKey: params.planKey,
      amountInr: params.amountInr,
      currency: "INR",
      status: params.status,
      providerOrderId: params.providerOrderId,
      upiRef: params.upiRef,
      receiptUrl: params.receiptUrl,
      createdAt: now
    };
  },
  async getPaymentOrder(orderIdOrProviderOrderId) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb.from("payment_orders").select("*").or(`order_id.eq.${orderIdOrProviderOrderId},provider_order_id.eq.${orderIdOrProviderOrderId}`).limit(1).maybeSingle();
      return data ? hydratePaymentOrder(data) : null;
    }
    if (!isSqliteAvailable()) return null;
    const row = db.prepare("SELECT * FROM payment_orders WHERE order_id = ? OR provider_order_id = ? LIMIT 1").get(orderIdOrProviderOrderId, orderIdOrProviderOrderId);
    return row ? hydratePaymentOrder(row) : null;
  },
  async markPaymentOrderVerified(params) {
    const existing = await this.getPaymentOrder(params.orderId);
    if (!existing) return null;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb.from("payment_orders").update({
        status: "captured",
        provider_payment_id: params.providerPaymentId,
        verified_by: params.actorId,
        verified_at: now,
        admin_note: params.note || "Gateway signature verified",
        updated_at: now
      }).eq("order_id", existing.orderId).select("*").single();
      if (error) throw new Error(error.message);
      if (existing.bookingId) {
        await sb.from("bookings").update({ payment_status: "settled" }).eq("id", existing.bookingId);
      }
      if (existing.productType === "digital_subscription" && existing.planKey) {
        await this.switchUserPlan(existing.userId, existing.planKey);
      }
      return hydratePaymentOrder(data);
    }
    db.prepare(`
      UPDATE payment_orders
      SET status = 'captured', provider_payment_id = ?, verified_by = ?, verified_at = ?, admin_note = ?, updated_at = ?
      WHERE order_id = ?
    `).run(
      params.providerPaymentId,
      params.actorId,
      now,
      params.note || "Gateway signature verified",
      now,
      existing.orderId
    );
    if (existing.bookingId) {
      db.prepare(`UPDATE bookings SET payment_status = 'settled' WHERE id = ?`).run(existing.bookingId);
    }
    if (existing.productType === "digital_subscription" && existing.planKey) {
      await this.switchUserPlan(existing.userId, existing.planKey);
    }
    return this.getPaymentOrder(existing.orderId);
  },
  async decideManualPaymentOrderAdmin(orderId, decision, note, actorName) {
    const existing = await this.getPaymentOrder(orderId);
    if (!existing) return null;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const bookingPaymentNext = decision === "captured" ? "settled" : decision;
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb.from("payment_orders").update({
        status: decision,
        verified_by: actorName,
        verified_at: now,
        admin_note: note,
        updated_at: now
      }).eq("order_id", existing.orderId).select("*").single();
      if (error) throw new Error(error.message);
      if (existing.bookingId) {
        await sb.from("bookings").update({ payment_status: bookingPaymentNext }).eq("id", existing.bookingId);
      }
      if (decision === "captured" && existing.productType === "digital_subscription" && existing.planKey) {
        await this.switchUserPlan(existing.userId, existing.planKey);
      }
      await sb.from("admin_audit_logs").insert({
        id: `aud-${Date.now()}`,
        actor_name: actorName,
        action: `PAYMENT_${decision.toUpperCase()}`,
        target_type: "payment_order",
        target_id: existing.orderId,
        reason: note,
        created_at: now
      });
      return hydratePaymentOrder(data);
    }
    db.prepare(`
      UPDATE payment_orders SET status = ?, verified_by = ?, verified_at = ?, admin_note = ?, updated_at = ? WHERE order_id = ?
    `).run(decision, actorName, now, note, now, existing.orderId);
    if (existing.bookingId) {
      db.prepare("UPDATE bookings SET payment_status = ? WHERE id = ?").run(bookingPaymentNext, existing.bookingId);
    }
    if (decision === "captured" && existing.productType === "digital_subscription" && existing.planKey) {
      await this.switchUserPlan(existing.userId, existing.planKey);
    }
    db.prepare(
      `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
       VALUES (?, ?, ?, 'payment_order', ?, ?, ?)`
    ).run(`aud-${Date.now()}`, actorName, `PAYMENT_${decision.toUpperCase()}`, existing.orderId, note, now);
    return this.getPaymentOrder(existing.orderId);
  },
  async createRefundAdmin(params) {
    const existing = await this.getPaymentOrder(params.orderId);
    if (!existing) return null;
    const refundId = `rfnd-${Date.now()}-${crypto5.randomBytes(2).toString("hex")}`;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const orderStatusNext = params.isPartial ? "partially_refunded" : "refunded";
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("refund_records").insert({
        id: refundId,
        order_id: existing.orderId,
        booking_id: existing.bookingId || null,
        user_id: existing.userId,
        amount_inr: params.amountInr,
        reason: params.reason,
        status: "processed",
        provider_refund_id: params.providerRefundId,
        processed_by: params.actorName,
        created_at: now
      });
      await sb.from("payment_orders").update({ status: orderStatusNext, admin_note: params.reason, updated_at: now }).eq("order_id", existing.orderId);
      if (existing.bookingId && !params.isPartial) {
        await sb.from("bookings").update({ payment_status: "refunded" }).eq("id", existing.bookingId);
      }
      await sb.from("admin_audit_logs").insert({
        id: `aud-${Date.now()}`,
        actor_name: params.actorName,
        action: "REFUND_PROCESSED",
        target_type: "payment_order",
        target_id: existing.orderId,
        reason: `\u20B9${params.amountInr} \u2014 ${params.reason}`,
        created_at: now
      });
    } else if (isSqliteAvailable()) {
      db.prepare(`
        INSERT INTO refund_records (id, order_id, booking_id, user_id, amount_inr, reason, status, provider_refund_id, processed_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 'processed', ?, ?, ?)
      `).run(
        refundId,
        existing.orderId,
        existing.bookingId || null,
        existing.userId,
        params.amountInr,
        params.reason,
        params.providerRefundId,
        params.actorName,
        now
      );
      db.prepare(`UPDATE payment_orders SET status = ?, admin_note = ?, updated_at = ? WHERE order_id = ?`).run(
        orderStatusNext,
        params.reason,
        now,
        existing.orderId
      );
      if (existing.bookingId && !params.isPartial) {
        db.prepare(`UPDATE bookings SET payment_status = 'refunded' WHERE id = ?`).run(existing.bookingId);
      }
      db.prepare(
        `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
         VALUES (?, ?, 'REFUND_PROCESSED', 'payment_order', ?, ?, ?)`
      ).run(`aud-${Date.now()}`, params.actorName, existing.orderId, `\u20B9${params.amountInr} \u2014 ${params.reason}`, now);
    }
    return {
      id: refundId,
      orderId: existing.orderId,
      bookingId: existing.bookingId,
      userId: existing.userId,
      amountInr: params.amountInr,
      reason: params.reason,
      status: "processed",
      providerRefundId: params.providerRefundId,
      processedBy: params.actorName,
      createdAt: now
    };
  },
  async rescheduleBooking(bookingId, dateLabel, startTime) {
    const bookingRow = await this.getBookingRow(bookingId);
    if (!bookingRow) return { ok: false };
    const companionId = String(bookingRow.companion_id);
    const oldRange = String(bookingRow.time_range || "");
    const startHour = Number(startTime.split(":")[0] || 10);
    const duration = Number(bookingRow.duration_hours || 2);
    const newRange = `${startTime} \u2013 ${String((startHour + duration) % 24).padStart(2, "0")}:00 IST`;
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: rows2 } = await sb.from("bookings").select("id, companion_id, date_label, time_range, status").eq("companion_id", companionId).neq("id", bookingId);
      const overlap2 = hasBookingOverlap(
        (rows2 || []).map((b) => ({
          companionId: String(b.companion_id),
          dateLabel: String(b.date_label),
          timeRange: String(b.time_range),
          status: b.status
        })),
        { companionId, dateLabel, startTime }
      );
      if (overlap2) return { ok: false, overlap: true };
      await sb.from("bookings").update({ date_label: dateLabel, time_range: newRange, rescheduled_from: oldRange }).eq("id", bookingId);
      return { ok: true, timeRange: newRange };
    }
    const rows = db.prepare("SELECT id, companion_id, date_label, time_range, status FROM bookings WHERE companion_id = ? AND id != ?").all(companionId, bookingId);
    const overlap = hasBookingOverlap(
      rows.map((b) => ({
        companionId: String(b.companion_id),
        dateLabel: String(b.date_label),
        timeRange: String(b.time_range),
        status: b.status
      })),
      { companionId, dateLabel, startTime }
    );
    if (overlap) return { ok: false, overlap: true };
    db.prepare("UPDATE bookings SET date_label = ?, time_range = ?, rescheduled_from = ? WHERE id = ?").run(
      dateLabel,
      newRange,
      oldRange,
      bookingId
    );
    return { ok: true, timeRange: newRange };
  },
  // ---------------- SAFETY: USER BLOCKING, REPORTING & ACCOUNT DELETION ----------------
  async isBlockedBetweenUsers(userA, userB) {
    if (!userA || !userB) return false;
    const sb = getSupabaseAdmin();
    if (sb) {
      const [{ count: c1 }, { count: c2 }] = await Promise.all([
        sb.from("user_blocks").select("id", { count: "exact", head: true }).eq("blocker_user_id", userA).eq("blocked_user_id", userB),
        sb.from("user_blocks").select("id", { count: "exact", head: true }).eq("blocker_user_id", userB).eq("blocked_user_id", userA)
      ]);
      return (c1 ?? 0) + (c2 ?? 0) > 0;
    }
    if (!isSqliteAvailable()) return false;
    const row = db.prepare(
      `SELECT id FROM user_blocks
         WHERE (blocker_user_id = ? AND blocked_user_id = ?) OR (blocker_user_id = ? AND blocked_user_id = ?) LIMIT 1`
    ).get(userA, userB, userB, userA);
    return Boolean(row);
  },
  async blockUser(blockerId, blockedId, reason = "") {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const id = `blk-${Date.now()}-${crypto5.randomBytes(2).toString("hex")}`;
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("user_blocks").upsert(
        { id, blocker_user_id: blockerId, blocked_user_id: blockedId, reason, created_at: now },
        { onConflict: "blocker_user_id,blocked_user_id" }
      );
      return;
    }
    if (isSqliteAvailable()) {
      db.prepare(
        `INSERT OR IGNORE INTO user_blocks (id, blocker_user_id, blocked_user_id, reason, created_at) VALUES (?, ?, ?, ?, ?)`
      ).run(id, blockerId, blockedId, reason, now);
    }
  },
  async unblockUser(blockerId, blockedId) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("user_blocks").delete().eq("blocker_user_id", blockerId).eq("blocked_user_id", blockedId);
      return;
    }
    if (isSqliteAvailable()) {
      db.prepare("DELETE FROM user_blocks WHERE blocker_user_id = ? AND blocked_user_id = ?").run(
        blockerId,
        blockedId
      );
    }
  },
  async listBlockedUsers(blockerId) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb.from("user_blocks").select("blocked_user_id").eq("blocker_user_id", blockerId);
      return (data || []).map((r) => String(r.blocked_user_id));
    }
    if (!isSqliteAvailable()) return [];
    const rows = db.prepare("SELECT blocked_user_id FROM user_blocks WHERE blocker_user_id = ?").all(blockerId);
    return rows.map((r) => r.blocked_user_id);
  },
  async createUserReport(params) {
    const id = `rep-${Date.now()}-${crypto5.randomBytes(2).toString("hex")}`;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("user_reports").insert({
        id,
        reporter_user_id: params.reporterUserId,
        target_user_id: params.targetUserId || null,
        target_companion_id: params.targetCompanionId || null,
        target_message_id: params.targetMessageId || null,
        target_type: params.targetType,
        reason: params.reason,
        details: params.details,
        evidence_url: params.evidenceUrl || "",
        status: "open",
        created_at: now,
        updated_at: now
      });
    } else if (isSqliteAvailable()) {
      db.prepare(`
        INSERT INTO user_reports (
          id, reporter_user_id, target_user_id, target_companion_id, target_message_id,
          target_type, reason, details, evidence_url, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?)
      `).run(
        id,
        params.reporterUserId,
        params.targetUserId || null,
        params.targetCompanionId || null,
        params.targetMessageId || null,
        params.targetType,
        params.reason,
        params.details,
        params.evidenceUrl || "",
        now,
        now
      );
    }
    return {
      id,
      reporterUserId: params.reporterUserId,
      targetUserId: params.targetUserId,
      targetCompanionId: params.targetCompanionId,
      targetMessageId: params.targetMessageId,
      targetType: params.targetType,
      reason: params.reason,
      details: params.details,
      evidenceUrl: params.evidenceUrl,
      status: "open",
      createdAt: now
    };
  },
  async decideReportAdmin(reportId, status, resolutionNote, actorName, suspendTargetUser = false) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: rep } = await sb.from("user_reports").update({ status, resolution_note: resolutionNote, reviewed_by: actorName, updated_at: now }).eq("id", reportId).select("*").maybeSingle();
      if (!rep) return null;
      if (suspendTargetUser && rep.target_user_id) {
        await this.deleteAdminUser(String(rep.target_user_id), false, actorName);
      }
      await sb.from("admin_audit_logs").insert({
        id: `aud-${Date.now()}`,
        actor_name: actorName,
        action: `REPORT_${status.toUpperCase()}`,
        target_type: "user_report",
        target_id: reportId,
        reason: resolutionNote,
        created_at: now
      });
      return hydrateReportRecord(rep);
    }
    const row = db.prepare("SELECT * FROM user_reports WHERE id = ?").get(reportId);
    if (!row) return null;
    db.prepare(
      `UPDATE user_reports SET status = ?, resolution_note = ?, reviewed_by = ?, updated_at = ? WHERE id = ?`
    ).run(status, resolutionNote, actorName, now, reportId);
    if (suspendTargetUser && row.target_user_id) {
      await this.deleteAdminUser(String(row.target_user_id), false, actorName);
    }
    db.prepare(
      `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
       VALUES (?, ?, ?, 'user_report', ?, ?, ?)`
    ).run(`aud-${Date.now()}`, actorName, `REPORT_${status.toUpperCase()}`, reportId, resolutionNote, now);
    const updated = db.prepare("SELECT * FROM user_reports WHERE id = ?").get(reportId);
    return hydrateReportRecord(updated);
  },
  async deleteUserAccountSelf(userId) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const delId = `del-${Date.now()}-${crypto5.randomBytes(2).toString("hex")}`;
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: existing2 } = await sb.from("users").select("id, email, phone").eq("id", userId).maybeSingle();
      if (!existing2) return false;
      await sb.from("sessions").delete().eq("user_id", userId);
      await sb.from("device_tokens").delete().eq("user_id", userId);
      await sb.from("users").update({
        is_deleted: true,
        display_name: "Deleted Member",
        email: null,
        phone: null,
        whatsapp_number: "",
        whatsapp_opt_in: false,
        avatar: "",
        photos_json: [],
        address: "",
        emergency_contact_name: "",
        emergency_contact_phone: ""
      }).eq("id", userId);
      await sb.from("account_deletion_requests").insert({
        id: delId,
        user_id: userId,
        identifier: String(existing2.email || existing2.phone || userId),
        reason: "Self-service DPDP account deletion completed",
        status: "completed",
        requested_at: now,
        processed_at: now
      });
      return true;
    }
    const existing = db.prepare("SELECT id, email, phone FROM users WHERE id = ?").get(userId);
    if (!existing) return false;
    db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
    db.prepare("DELETE FROM device_tokens WHERE user_id = ?").run(userId);
    db.prepare(
      `UPDATE users SET is_deleted = 1, display_name = 'Deleted Member', email = ?, phone = '',
       whatsapp_number = '', whatsapp_opt_in = 0, avatar = '', photos_json = '[]', address = '',
       emergency_contact_name = '', emergency_contact_phone = '' WHERE id = ?`
    ).run(`deleted-${userId}@deleted.sathi.local`, userId);
    db.prepare(
      `INSERT INTO account_deletion_requests (id, user_id, identifier, reason, status, requested_at, processed_at)
       VALUES (?, ?, ?, 'Self-service DPDP account deletion completed', 'completed', ?, ?)`
    ).run(delId, userId, String(existing.email || existing.phone || userId), now, now);
    return true;
  },
  async createPublicDeletionRequest(identifier, reason) {
    const id = `delreq-${Date.now()}-${crypto5.randomBytes(2).toString("hex")}`;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const matched = await this.findUserRowByIdentifier(identifier);
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("account_deletion_requests").insert({
        id,
        user_id: matched ? String(matched.id) : null,
        identifier: identifier.trim(),
        reason: reason.trim(),
        status: "pending",
        requested_at: now
      });
    } else if (isSqliteAvailable()) {
      db.prepare(
        `INSERT INTO account_deletion_requests (id, user_id, identifier, reason, status, requested_at)
         VALUES (?, ?, ?, ?, 'pending', ?)`
      ).run(id, matched ? String(matched.id) : null, identifier.trim(), reason.trim(), now);
    }
    return { id };
  },
  async registerDeviceToken(userId, token, platform, deviceLabel = "") {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("device_tokens").upsert(
        { token, user_id: userId, platform, device_label: deviceLabel, created_at: now, updated_at: now },
        { onConflict: "token" }
      );
      return;
    }
    if (isSqliteAvailable()) {
      db.prepare(
        `INSERT OR REPLACE INTO device_tokens (token, user_id, platform, device_label, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(token, userId, platform, deviceLabel, now, now);
    }
  },
  async unregisterDeviceToken(userId, token) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("device_tokens").delete().eq("user_id", userId).eq("token", token);
      return;
    }
    if (isSqliteAvailable()) {
      db.prepare("DELETE FROM device_tokens WHERE user_id = ? AND token = ?").run(userId, token);
    }
  }
};

// server/adminControlStore.ts
var memPaymentConfig = { ...DEFAULT_PAYMENT_CONFIG };
var memMapConfig = { ...DEFAULT_MAP_CONFIG };
var memNotificationConfig = {
  ...DEFAULT_NOTIFICATION_CONFIG,
  rules: DEFAULT_NOTIFICATION_CONFIG.rules.map((r) => ({ ...r }))
};
var memPopups = [];
var memNotifications = [];
var memWhatsappLogs = [];
function parseJson(val, fallback) {
  if (val === null || val === void 0) return fallback;
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch {
      return fallback;
    }
  }
  return val;
}
function hydratePopup(row, isPg) {
  return {
    id: String(row.id),
    title: String(row.title),
    subtitle: String(row.subtitle || ""),
    body: String(row.body),
    badgeText: String(row.badge_text || "Update"),
    popupType: row.popup_type || "announcement",
    themeTone: row.theme_tone || "terracotta",
    layout: row.layout || "center_modal",
    imageUrl: String(row.image_url || ""),
    promoCode: row.promo_code ? String(row.promo_code) : "",
    accentColor: row.accent_color ? String(row.accent_color) : "",
    maxWidth: row.max_width || "md",
    showBackdrop: row.show_backdrop === void 0 || row.show_backdrop === null ? true : Boolean(row.show_backdrop),
    ctaLabel: String(row.cta_label || "Explore Now"),
    ctaActionType: row.cta_action_type || "route",
    ctaTarget: String(row.cta_target || "/companions"),
    secondaryCtaLabel: String(row.secondary_cta_label || "Dismiss"),
    targetRoutes: isPg ? parseJson(row.target_routes_json, ["all"]) : parseJson(row.target_routes_json, ["all"]),
    targetCity: row.target_city || "All",
    targetAudience: row.target_audience || "all",
    triggerMode: row.trigger_mode || "immediate",
    delaySeconds: Number(row.delay_seconds ?? 0),
    frequency: row.frequency || "once_per_session",
    dismissible: Boolean(row.dismissible),
    priority: Number(row.priority ?? 10),
    startsAt: String(row.starts_at || ""),
    endsAt: String(row.ends_at || ""),
    isActive: Boolean(row.is_active),
    createdAt: String(row.created_at || (/* @__PURE__ */ new Date()).toISOString()),
    updatedAt: String(row.updated_at || (/* @__PURE__ */ new Date()).toISOString())
  };
}
function hydrateNotification(row) {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    type: row.type,
    title: String(row.title),
    body: String(row.body),
    priority: row.priority || "normal",
    ctaLabel: row.cta_label ? String(row.cta_label) : void 0,
    ctaRoute: row.cta_route ? String(row.cta_route) : void 0,
    read: Boolean(row.read),
    whatsappStatus: row.whatsapp_status || "queued_wa_link",
    whatsappLink: row.whatsapp_link ? String(row.whatsapp_link) : void 0,
    createdAt: String(row.created_at)
  };
}
function hydrateWhatsappLog(row) {
  return {
    id: String(row.id),
    notificationId: row.notification_id ? String(row.notification_id) : void 0,
    recipientPhone: String(row.recipient_phone),
    recipientName: String(row.recipient_name || ""),
    type: row.type,
    messageText: String(row.message_text),
    status: String(row.status),
    provider: String(row.provider),
    detail: String(row.detail || ""),
    whatsappLink: row.whatsapp_link ? String(row.whatsapp_link) : void 0,
    createdAt: String(row.created_at)
  };
}
async function appendAuditLog(actorName, action, targetType, targetId, reason) {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const id = `aud-${Date.now()}-${crypto6.randomBytes(2).toString("hex")}`;
  const sb = getSupabaseAdmin();
  if (sb) {
    await sb.from("admin_audit_logs").insert({
      id,
      actor_name: actorName,
      action,
      target_type: targetType,
      target_id: targetId,
      reason,
      created_at: now
    });
    return;
  }
  if (!isSqliteAvailable()) return;
  db.prepare(
    `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, actorName, action, targetType, targetId, reason, now);
}
var adminControlStore = {
  // ---------------- PAYMENT CONFIG ----------------
  async getPaymentConfig() {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb.from("platform_settings").select("value_json, updated_at").eq("key", "payment_config").maybeSingle();
      if (!error && data) {
        const parsed = parseJson(data.value_json, {});
        return {
          ...DEFAULT_PAYMENT_CONFIG,
          ...parsed,
          updatedAt: data.updated_at ? String(data.updated_at) : void 0
        };
      }
      return memPaymentConfig;
    }
    if (!isSqliteAvailable()) return memPaymentConfig;
    const row = db.prepare("SELECT value_json, updated_at FROM platform_settings WHERE key = ?").get("payment_config");
    if (!row) return DEFAULT_PAYMENT_CONFIG;
    return {
      ...DEFAULT_PAYMENT_CONFIG,
      ...parseJson(row.value_json, {}),
      updatedAt: row.updated_at
    };
  },
  async savePaymentConfig(input, actorName) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sanitized = {
      ...DEFAULT_PAYMENT_CONFIG,
      ...input,
      qrImageUrl: safeHttpOrRelativeUrl(input.qrImageUrl, true),
      updatedAt: now
    };
    memPaymentConfig = sanitized;
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from("platform_settings").upsert(
        {
          key: "payment_config",
          value_json: sanitized,
          updated_by: actorName,
          updated_at: now
        },
        { onConflict: "key" }
      );
      if (error) {
        console.warn("[AdminControlStore] platform_settings upsert fallback:", error.message);
      }
      await appendAuditLog(
        actorName,
        "PAYMENT_CONFIG_UPDATED",
        "payment_config",
        "payment_config",
        `UPI=${sanitized.upiMerchantId}, QR=${sanitized.qrEnabled}, Fee=\u20B9${sanitized.platformFeeInr}`
      );
      return sanitized;
    }
    if (isSqliteAvailable()) {
      db.prepare(
        `INSERT OR REPLACE INTO platform_settings (key, value_json, updated_by, updated_at)
         VALUES ('payment_config', ?, ?, ?)`
      ).run(JSON.stringify(sanitized), actorName, now);
      await appendAuditLog(
        actorName,
        "PAYMENT_CONFIG_UPDATED",
        "payment_config",
        "payment_config",
        `UPI=${sanitized.upiMerchantId}, QR=${sanitized.qrEnabled}, Fee=\u20B9${sanitized.platformFeeInr}`
      );
    }
    return sanitized;
  },
  // ---------------- MAP SERVICE CONFIG ----------------
  async getMapConfig() {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb.from("platform_settings").select("value_json, updated_at").eq("key", "map_config").maybeSingle();
      if (!error && data) {
        const parsed = parseJson(data.value_json, {});
        return {
          ...DEFAULT_MAP_CONFIG,
          ...parsed,
          updatedAt: data.updated_at ? String(data.updated_at) : void 0
        };
      }
      return memMapConfig;
    }
    if (!isSqliteAvailable()) return memMapConfig;
    const row = db.prepare("SELECT value_json, updated_at FROM platform_settings WHERE key = ?").get("map_config");
    if (!row) return DEFAULT_MAP_CONFIG;
    return {
      ...DEFAULT_MAP_CONFIG,
      ...parseJson(row.value_json, {}),
      updatedAt: row.updated_at
    };
  },
  async saveMapConfig(input, actorName) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sanitized = {
      ...DEFAULT_MAP_CONFIG,
      ...input,
      customTileUrlTemplate: safeHttpOrRelativeUrl(input.customTileUrlTemplate, false) || input.customTileUrlTemplate.trim(),
      customDarkTileUrlTemplate: safeHttpOrRelativeUrl(input.customDarkTileUrlTemplate, false) || input.customDarkTileUrlTemplate.trim(),
      updatedAt: now
    };
    memMapConfig = sanitized;
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from("platform_settings").upsert(
        {
          key: "map_config",
          value_json: sanitized,
          updated_by: actorName,
          updated_at: now
        },
        { onConflict: "key" }
      );
      if (error) {
        console.warn("[AdminControlStore] platform_settings map_config upsert fallback:", error.message);
      }
      await appendAuditLog(
        actorName,
        "MAP_CONFIG_UPDATED",
        "map_config",
        "map_config",
        `Provider=${sanitized.provider}, Dark=${sanitized.darkProvider}, Enabled=${sanitized.enabled}, Radius=${sanitized.privacyRadiusMeters}m`
      );
      return sanitized;
    }
    if (isSqliteAvailable()) {
      db.prepare(
        `INSERT OR REPLACE INTO platform_settings (key, value_json, updated_by, updated_at)
         VALUES ('map_config', ?, ?, ?)`
      ).run(JSON.stringify(sanitized), actorName, now);
      await appendAuditLog(
        actorName,
        "MAP_CONFIG_UPDATED",
        "map_config",
        "map_config",
        `Provider=${sanitized.provider}, Dark=${sanitized.darkProvider}, Enabled=${sanitized.enabled}, Radius=${sanitized.privacyRadiusMeters}m`
      );
    }
    return sanitized;
  },
  // ---------------- NOTIFICATION CONFIG ----------------
  async getNotificationConfig() {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb.from("platform_settings").select("value_json, updated_at").eq("key", "notification_config").maybeSingle();
      if (!error && data) {
        const parsed2 = parseJson(data.value_json, {});
        return {
          ...DEFAULT_NOTIFICATION_CONFIG,
          ...parsed2,
          rules: parsed2.rules && parsed2.rules.length > 0 ? parsed2.rules : DEFAULT_NOTIFICATION_CONFIG.rules,
          updatedAt: data.updated_at ? String(data.updated_at) : void 0
        };
      }
      return memNotificationConfig;
    }
    if (!isSqliteAvailable()) return memNotificationConfig;
    const row = db.prepare("SELECT value_json, updated_at FROM platform_settings WHERE key = ?").get("notification_config");
    if (!row) return DEFAULT_NOTIFICATION_CONFIG;
    const parsed = parseJson(row.value_json, {});
    return {
      ...DEFAULT_NOTIFICATION_CONFIG,
      ...parsed,
      rules: parsed.rules && parsed.rules.length > 0 ? parsed.rules : DEFAULT_NOTIFICATION_CONFIG.rules,
      updatedAt: row.updated_at
    };
  },
  async saveNotificationConfig(input, actorName) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const sanitized = {
      ...DEFAULT_NOTIFICATION_CONFIG,
      ...input,
      whatsappWebhookUrl: safeHttpOrRelativeUrl(input.whatsappWebhookUrl, false),
      updatedAt: now
    };
    memNotificationConfig = sanitized;
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from("platform_settings").upsert(
        {
          key: "notification_config",
          value_json: sanitized,
          updated_by: actorName,
          updated_at: now
        },
        { onConflict: "key" }
      );
      if (error) {
        console.warn("[AdminControlStore] notification_config fallback:", error.message);
      }
      await appendAuditLog(
        actorName,
        "NOTIFICATION_CONFIG_UPDATED",
        "notification_config",
        "notification_config",
        `WhatsApp=${sanitized.whatsappEnabled} (${sanitized.whatsappProvider})`
      );
      return sanitized;
    }
    if (isSqliteAvailable()) {
      db.prepare(
        `INSERT OR REPLACE INTO platform_settings (key, value_json, updated_by, updated_at)
         VALUES ('notification_config', ?, ?, ?)`
      ).run(JSON.stringify(sanitized), actorName, now);
      await appendAuditLog(
        actorName,
        "NOTIFICATION_CONFIG_UPDATED",
        "notification_config",
        "notification_config",
        `WhatsApp=${sanitized.whatsappEnabled} (${sanitized.whatsappProvider})`
      );
    }
    return sanitized;
  },
  // ---------------- CUSTOM POPUPS ----------------
  async listPopups(activeOnly = false) {
    const sb = getSupabaseAdmin();
    if (sb) {
      let query = sb.from("admin_popups").select("*").order("priority", { ascending: false });
      if (activeOnly) query = query.eq("is_active", true);
      const { data, error } = await query;
      if (!error && data) {
        return data.map((r) => hydratePopup(r, true));
      }
      return activeOnly ? memPopups.filter((p) => p.isActive) : memPopups;
    }
    if (!isSqliteAvailable()) {
      return activeOnly ? memPopups.filter((p) => p.isActive) : memPopups;
    }
    const sql = activeOnly ? "SELECT * FROM admin_popups WHERE is_active = 1 ORDER BY priority DESC, updated_at DESC" : "SELECT * FROM admin_popups ORDER BY priority DESC, updated_at DESC";
    const rows = db.prepare(sql).all();
    return rows.map((r) => hydratePopup(r, false));
  },
  async createPopup(input, actorName) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const id = `pop-${crypto6.randomBytes(4).toString("hex")}`;
    const popup = {
      ...input,
      id,
      imageUrl: safeHttpOrRelativeUrl(input.imageUrl, true),
      ctaTarget: input.ctaActionType === "external_url" ? safeHttpOrRelativeUrl(input.ctaTarget, false) : input.ctaTarget,
      createdAt: now,
      updatedAt: now
    };
    memPopups = [popup, ...memPopups];
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from("admin_popups").insert({
        id: popup.id,
        title: popup.title,
        subtitle: popup.subtitle,
        body: popup.body,
        badge_text: popup.badgeText,
        popup_type: popup.popupType,
        theme_tone: popup.themeTone,
        layout: popup.layout,
        image_url: popup.imageUrl,
        promo_code: popup.promoCode || "",
        accent_color: popup.accentColor || "",
        max_width: popup.maxWidth || "md",
        show_backdrop: popup.showBackdrop !== false,
        cta_label: popup.ctaLabel,
        cta_action_type: popup.ctaActionType,
        cta_target: popup.ctaTarget,
        secondary_cta_label: popup.secondaryCtaLabel,
        target_routes_json: popup.targetRoutes,
        target_city: popup.targetCity,
        target_audience: popup.targetAudience,
        trigger_mode: popup.triggerMode,
        delay_seconds: popup.delaySeconds,
        frequency: popup.frequency,
        dismissible: popup.dismissible,
        priority: popup.priority,
        starts_at: popup.startsAt,
        ends_at: popup.endsAt,
        is_active: popup.isActive,
        created_at: now,
        updated_at: now
      });
      if (error) console.warn("[AdminControlStore] popup insert fallback:", error.message);
      await appendAuditLog(actorName, "POPUP_CREATED", "admin_popup", popup.id, popup.title);
      return popup;
    }
    if (isSqliteAvailable()) {
      db.prepare(`
        INSERT INTO admin_popups (
          id, title, subtitle, body, badge_text, popup_type, theme_tone, layout,
          image_url, promo_code, accent_color, max_width, show_backdrop,
          cta_label, cta_action_type, cta_target, secondary_cta_label,
          target_routes_json, target_city, target_audience, trigger_mode, delay_seconds,
          frequency, dismissible, priority, starts_at, ends_at, is_active, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        popup.id,
        popup.title,
        popup.subtitle,
        popup.body,
        popup.badgeText,
        popup.popupType,
        popup.themeTone,
        popup.layout,
        popup.imageUrl,
        popup.promoCode || "",
        popup.accentColor || "",
        popup.maxWidth || "md",
        popup.showBackdrop !== false ? 1 : 0,
        popup.ctaLabel,
        popup.ctaActionType,
        popup.ctaTarget,
        popup.secondaryCtaLabel,
        JSON.stringify(popup.targetRoutes),
        popup.targetCity,
        popup.targetAudience,
        popup.triggerMode,
        popup.delaySeconds,
        popup.frequency,
        popup.dismissible ? 1 : 0,
        popup.priority,
        popup.startsAt,
        popup.endsAt,
        popup.isActive ? 1 : 0,
        now,
        now
      );
      await appendAuditLog(actorName, "POPUP_CREATED", "admin_popup", popup.id, popup.title);
    }
    return popup;
  },
  async updatePopup(id, input, actorName) {
    const all = await this.listPopups(false);
    const existing = all.find((p) => p.id === id);
    if (!existing) return null;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const merged = {
      ...existing,
      ...input,
      imageUrl: input.imageUrl !== void 0 ? safeHttpOrRelativeUrl(input.imageUrl, true) : existing.imageUrl,
      ctaTarget: input.ctaActionType === "external_url" || input.ctaActionType === void 0 && existing.ctaActionType === "external_url" ? safeHttpOrRelativeUrl(input.ctaTarget ?? existing.ctaTarget, false) : input.ctaTarget ?? existing.ctaTarget,
      updatedAt: now
    };
    memPopups = memPopups.map((p) => p.id === id ? merged : p);
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("admin_popups").update({
        title: merged.title,
        subtitle: merged.subtitle,
        body: merged.body,
        badge_text: merged.badgeText,
        popup_type: merged.popupType,
        theme_tone: merged.themeTone,
        layout: merged.layout,
        image_url: merged.imageUrl,
        promo_code: merged.promoCode || "",
        accent_color: merged.accentColor || "",
        max_width: merged.maxWidth || "md",
        show_backdrop: merged.showBackdrop !== false,
        cta_label: merged.ctaLabel,
        cta_action_type: merged.ctaActionType,
        cta_target: merged.ctaTarget,
        secondary_cta_label: merged.secondaryCtaLabel,
        target_routes_json: merged.targetRoutes,
        target_city: merged.targetCity,
        target_audience: merged.targetAudience,
        trigger_mode: merged.triggerMode,
        delay_seconds: merged.delaySeconds,
        frequency: merged.frequency,
        dismissible: merged.dismissible,
        priority: merged.priority,
        starts_at: merged.startsAt,
        ends_at: merged.endsAt,
        is_active: merged.isActive,
        updated_at: now
      }).eq("id", id);
      await appendAuditLog(
        actorName,
        "POPUP_UPDATED",
        "admin_popup",
        id,
        `${merged.title} (active=${merged.isActive})`
      );
      return merged;
    }
    if (isSqliteAvailable()) {
      db.prepare(`
        UPDATE admin_popups SET
          title = ?, subtitle = ?, body = ?, badge_text = ?, popup_type = ?, theme_tone = ?, layout = ?,
          image_url = ?, promo_code = ?, accent_color = ?, max_width = ?, show_backdrop = ?,
          cta_label = ?, cta_action_type = ?, cta_target = ?, secondary_cta_label = ?,
          target_routes_json = ?, target_city = ?, target_audience = ?, trigger_mode = ?, delay_seconds = ?,
          frequency = ?, dismissible = ?, priority = ?, starts_at = ?, ends_at = ?, is_active = ?, updated_at = ?
        WHERE id = ?
      `).run(
        merged.title,
        merged.subtitle,
        merged.body,
        merged.badgeText,
        merged.popupType,
        merged.themeTone,
        merged.layout,
        merged.imageUrl,
        merged.promoCode || "",
        merged.accentColor || "",
        merged.maxWidth || "md",
        merged.showBackdrop !== false ? 1 : 0,
        merged.ctaLabel,
        merged.ctaActionType,
        merged.ctaTarget,
        merged.secondaryCtaLabel,
        JSON.stringify(merged.targetRoutes),
        merged.targetCity,
        merged.targetAudience,
        merged.triggerMode,
        merged.delaySeconds,
        merged.frequency,
        merged.dismissible ? 1 : 0,
        merged.priority,
        merged.startsAt,
        merged.endsAt,
        merged.isActive ? 1 : 0,
        now,
        id
      );
      await appendAuditLog(
        actorName,
        "POPUP_UPDATED",
        "admin_popup",
        id,
        `${merged.title} (active=${merged.isActive})`
      );
    }
    return merged;
  },
  async deletePopup(id, actorName) {
    memPopups = memPopups.filter((p) => p.id !== id);
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("admin_popups").delete().eq("id", id);
      await appendAuditLog(actorName, "POPUP_DELETED", "admin_popup", id, "Deleted by admin");
      return;
    }
    if (isSqliteAvailable()) {
      db.prepare("DELETE FROM admin_popups WHERE id = ?").run(id);
      await appendAuditLog(actorName, "POPUP_DELETED", "admin_popup", id, "Deleted by admin");
    }
  },
  async getPublicMarketplaceConfig() {
    const [paymentConfig, mapConfig, activePopups, notifConfig] = await Promise.all([
      this.getPaymentConfig(),
      this.getMapConfig(),
      this.listPopups(true),
      this.getNotificationConfig()
    ]);
    const versionStamps = [
      paymentConfig.updatedAt || "",
      mapConfig.updatedAt || "",
      notifConfig.updatedAt || "",
      ...activePopups.map((p) => p.updatedAt || "")
    ].filter(Boolean).sort().reverse();
    return {
      paymentConfig,
      mapConfig: sanitizePublicMapConfig(mapConfig),
      activePopups,
      whatsappBusinessNumber: notifConfig.whatsappBusinessNumber,
      whatsappAlertsEnabled: notifConfig.whatsappEnabled,
      legalIdentity: buildLegalIdentityConfig(),
      paymentMode: paymentGateway.isLiveConfigured() ? "live" : "sandbox",
      version: versionStamps[0] || "1.0.0"
    };
  },
  // ---------------- ADMIN MULTI-COMPANION CREATOR / EDITOR ----------------
  async createAdminCompanion(d, actorName) {
    const id = `comp-${crypto6.randomBytes(5).toString("hex")}`;
    const baseSlug = slugifyCompanion(d.name, d.city);
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const citySpots = getPublicVenuesForCity(d.city);
    const avatar = safeHttpOrRelativeUrl(d.avatar, true) || citySpots[0]?.image || JAIPUR_VENUES[0].image;
    const tierNum = Math.min(4, Math.max(1, d.vettingTier));
    const defaultTierLabel = tierNum === 4 ? "Tier 4 \u2022 Police & Background Cleared" : tierNum === 3 ? "Tier 3 \u2022 3D Liveness & DigiLocker Verified" : tierNum === 2 ? "Tier 2 \u2022 DigiLocker Govt ID Verified" : "Tier 1 \u2022 Phone & 18+ Verified";
    const verificationLabel = d.verificationLabel?.trim() || defaultTierLabel;
    const neighborhoodKey = d.neighborhood.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "central-hub";
    const permittedActivities = d.activities.map((act, idx) => ({
      id: `act-${idx + 1}`,
      title: `${act} Meetup`,
      category: act,
      icon: act.toLowerCase().includes("cafe") ? "coffee" : act.toLowerCase().includes("art") ? "palette" : act.toLowerCase().includes("theatre") || act.toLowerCase().includes("movie") ? "theaters" : "location_city",
      badge: "Verified Public",
      description: `Strictly platonic public-venue ${act.toLowerCase()} in ${d.neighborhood}, ${d.city}.`,
      duration: `${d.minHours} \u2013 ${Math.min(6, d.minHours + 2)} Hours`,
      pace: "Public Venues Only"
    }));
    const availabilityMatrix = [
      {
        slotLabel: "Morning (09:30 AM \u2013 12:30 PM)",
        days: [
          { day: "Thu", dateLabel: "Dec 04", status: "available", startTime: "09:30 AM" },
          { day: "Fri", dateLabel: "Dec 05", status: "available", startTime: "09:30 AM" },
          { day: "Sat", dateLabel: "Dec 06", status: "available", startTime: "09:30 AM" },
          { day: "Sun", dateLabel: "Dec 07", status: "available", startTime: "09:30 AM" }
        ]
      },
      {
        slotLabel: "Afternoon (03:30 PM \u2013 06:30 PM)",
        days: [
          { day: "Thu", dateLabel: "Dec 04", status: "available", startTime: "03:30 PM" },
          { day: "Fri", dateLabel: "Dec 05", status: "available", startTime: "03:30 PM" },
          { day: "Sat", dateLabel: "Dec 06", status: "available", startTime: "03:30 PM" },
          { day: "Sun", dateLabel: "Dec 07", status: "available", startTime: "03:30 PM" }
        ]
      }
    ];
    const extendedBio = d.extendedBio?.trim() || d.bio;
    const interests = d.interests && d.interests.length > 0 ? d.interests : d.activities.map((a) => `\u2728 ${a}`);
    const preferredVenues = d.preferredVenues && d.preferredVenues.length > 0 ? d.preferredVenues : citySpots.map((s) => s.name);
    const memberSince = d.memberSince?.trim() || "Nov 2026";
    const completionRate = d.completionRate?.trim() || "100%";
    const avgResponse = d.avgResponse?.trim() || "~12 Minutes";
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: slugExists2 } = await sb.from("companions").select("id").eq("slug", baseSlug).maybeSingle();
      const slug2 = slugExists2 ? `${baseSlug}-${id.slice(-4)}` : baseSlug;
      const pgPayload = {
        id,
        slug: slug2,
        owner_user_id: null,
        status: d.status,
        is_demo: false,
        is_sponsored: d.isSponsored,
        accepting_bookings: d.acceptingBookings,
        name: d.name,
        age: d.age,
        tagline: d.tagline,
        city: d.city,
        neighborhood: `${d.neighborhood}, ${d.city}`,
        neighborhood_key: neighborhoodKey,
        rating: 5,
        review_count: 0,
        hourly_rate_inr: d.hourlyRate,
        min_hours: d.minHours,
        vetting_tier: tierNum,
        verification_label: verificationLabel,
        languages: d.languages,
        bio: d.bio,
        extended_bio: extendedBio,
        interests_json: interests,
        activities_json: d.activities,
        activity_categories_json: d.activities,
        preferred_venues_json: preferredVenues,
        avatar,
        avatar_alt: `Verified SathiSarthi companion portrait for ${d.name}`,
        available_today: d.availableToday,
        weekend_only: d.weekendOnly,
        member_since: memberSince,
        completion_rate: completionRate,
        avg_response: avgResponse,
        public_spots_json: citySpots,
        permitted_activities_json: permittedActivities,
        availability_matrix_json: availabilityMatrix,
        created_at: now
      };
      const attempt0006 = await sb.from("companions").insert({
        ...pgPayload,
        admin_created: true,
        created_by_admin: actorName
      });
      if (attempt0006.error) {
        const msg = String(attempt0006.error.message || "").toLowerCase();
        if (attempt0006.error.code === "42703" || msg.includes("schema cache") || msg.includes("admin_created")) {
          const fallback = await sb.from("companions").insert(pgPayload);
          if (fallback.error) throw new Error(fallback.error.message);
        } else {
          throw new Error(attempt0006.error.message);
        }
      }
      await appendAuditLog(
        actorName,
        "COMPANION_CREATED_BY_ADMIN",
        "companion",
        id,
        `${d.name} (${d.city}, \u20B9${d.hourlyRate}/hr, status=${d.status})`
      );
      return {
        id,
        slug: slug2,
        status: d.status,
        isDemo: false,
        isSponsored: d.isSponsored,
        acceptingBookings: d.acceptingBookings,
        name: d.name,
        age: d.age,
        tagline: d.tagline,
        city: d.city,
        neighborhood: `${d.neighborhood}, ${d.city}`,
        neighborhoodKey,
        rating: 5,
        reviewCount: 0,
        hourlyRate: d.hourlyRate,
        minHours: d.minHours,
        vettingTier: tierNum,
        verificationLabel,
        languages: d.languages,
        bio: d.bio,
        extendedBio,
        interests,
        activities: d.activities,
        activityCategories: d.activities,
        preferredVenues,
        avatar,
        avatarAlt: `Verified Sathi companion portrait for ${d.name}`,
        availableToday: d.availableToday,
        weekendOnly: d.weekendOnly,
        memberSince,
        completionRate,
        avgResponse,
        publicSpots: citySpots,
        permittedActivities,
        reviews: [],
        availabilityMatrix
      };
    }
    if (!isSqliteAvailable()) {
      throw new Error("STORAGE_UNAVAILABLE");
    }
    const slugExists = db.prepare("SELECT id FROM companions WHERE slug = ?").get(baseSlug);
    const slug = slugExists ? `${baseSlug}-${id.slice(-4)}` : baseSlug;
    db.prepare(`
      INSERT INTO companions (
        id, slug, owner_user_id, status, is_demo, is_sponsored, accepting_bookings,
        name, age, tagline, city, neighborhood, neighborhood_key, rating, review_count,
        hourly_rate, min_hours, vetting_tier, verification_label, languages_json,
        bio, extended_bio, interests_json, activities_json, activity_categories_json,
        preferred_venues_json, avatar, avatar_alt, available_today, weekend_only,
        member_since, completion_rate, avg_response, public_spots_json,
        permitted_activities_json, availability_matrix_json, admin_created, created_by_admin, created_at
      ) VALUES (?, ?, NULL, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, 5.0, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `).run(
      id,
      slug,
      d.status,
      d.isSponsored ? 1 : 0,
      d.acceptingBookings ? 1 : 0,
      d.name,
      d.age,
      d.tagline,
      d.city,
      `${d.neighborhood}, ${d.city}`,
      neighborhoodKey,
      d.hourlyRate,
      d.minHours,
      tierNum,
      verificationLabel,
      JSON.stringify(d.languages),
      d.bio,
      extendedBio,
      JSON.stringify(interests),
      JSON.stringify(d.activities),
      JSON.stringify(d.activities),
      JSON.stringify(preferredVenues),
      avatar,
      `Verified SathiSarthi companion portrait for ${d.name}`,
      d.availableToday ? 1 : 0,
      d.weekendOnly ? 1 : 0,
      memberSince,
      completionRate,
      avgResponse,
      JSON.stringify(citySpots),
      JSON.stringify(permittedActivities),
      JSON.stringify(availabilityMatrix),
      actorName,
      now
    );
    await appendAuditLog(
      actorName,
      "COMPANION_CREATED_BY_ADMIN",
      "companion",
      id,
      `${d.name} (${d.city}, \u20B9${d.hourlyRate}/hr, status=${d.status})`
    );
    return {
      id,
      slug,
      status: d.status,
      isDemo: false,
      isSponsored: d.isSponsored,
      acceptingBookings: d.acceptingBookings,
      name: d.name,
      age: d.age,
      tagline: d.tagline,
      city: d.city,
      neighborhood: `${d.neighborhood}, ${d.city}`,
      neighborhoodKey,
      rating: 5,
      reviewCount: 0,
      hourlyRate: d.hourlyRate,
      minHours: d.minHours,
      vettingTier: tierNum,
      verificationLabel,
      languages: d.languages,
      bio: d.bio,
      extendedBio,
      interests,
      activities: d.activities,
      activityCategories: d.activities,
      preferredVenues,
      avatar,
      avatarAlt: `Verified Sathi companion portrait for ${d.name}`,
      availableToday: d.availableToday,
      weekendOnly: d.weekendOnly,
      memberSince,
      completionRate,
      avgResponse,
      publicSpots: citySpots,
      permittedActivities,
      reviews: [],
      availabilityMatrix
    };
  },
  async updateAdminCompanion(id, d, actorName) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: existing2 } = await sb.from("companions").select("*").eq("id", id).maybeSingle();
      if (!existing2) return false;
      const patch = {};
      if (d.name !== void 0) patch.name = d.name;
      if (d.age !== void 0) patch.age = d.age;
      if (d.tagline !== void 0) patch.tagline = d.tagline;
      if (d.city !== void 0) patch.city = d.city;
      if (d.neighborhood !== void 0) {
        patch.neighborhood = d.neighborhood.includes(",") ? d.neighborhood : `${d.neighborhood}, ${d.city || existing2.city}`;
      }
      if (d.hourlyRate !== void 0) patch.hourly_rate_inr = d.hourlyRate;
      if (d.minHours !== void 0) patch.min_hours = d.minHours;
      if (d.vettingTier !== void 0) patch.vetting_tier = d.vettingTier;
      if (d.verificationLabel !== void 0) patch.verification_label = d.verificationLabel;
      if (d.bio !== void 0) {
        patch.bio = d.bio;
        if (d.extendedBio === void 0) patch.extended_bio = d.bio;
      }
      if (d.extendedBio !== void 0) patch.extended_bio = d.extendedBio;
      if (d.interests !== void 0) patch.interests_json = d.interests;
      if (d.preferredVenues !== void 0) patch.preferred_venues_json = d.preferredVenues;
      if (d.memberSince !== void 0) patch.member_since = d.memberSince;
      if (d.completionRate !== void 0) patch.completion_rate = d.completionRate;
      if (d.avgResponse !== void 0) patch.avg_response = d.avgResponse;
      if (d.city !== void 0) patch.public_spots_json = getPublicVenuesForCity(d.city);
      if (d.activities !== void 0) {
        patch.activities_json = d.activities;
        patch.activity_categories_json = d.activities;
      }
      if (d.languages !== void 0) patch.languages = d.languages;
      if (d.avatar !== void 0) {
        const safe = safeHttpOrRelativeUrl(d.avatar, true);
        if (safe) patch.avatar = safe;
      }
      if (d.status !== void 0) patch.status = d.status;
      if (d.isSponsored !== void 0) patch.is_sponsored = d.isSponsored;
      if (d.acceptingBookings !== void 0) patch.accepting_bookings = d.acceptingBookings;
      if (d.availableToday !== void 0) patch.available_today = d.availableToday;
      if (d.weekendOnly !== void 0) patch.weekend_only = d.weekendOnly;
      const { error } = await sb.from("companions").update(patch).eq("id", id);
      if (error) throw new Error(error.message);
      await appendAuditLog(actorName, "COMPANION_UPDATED_BY_ADMIN", "companion", id, `Updated fields: ${Object.keys(patch).join(", ")}`);
      return true;
    }
    if (!isSqliteAvailable()) return false;
    const existing = db.prepare("SELECT * FROM companions WHERE id = ?").get(id);
    if (!existing) return false;
    const nextName = d.name ?? String(existing.name);
    const nextAge = d.age ?? Number(existing.age);
    const nextTagline = d.tagline ?? String(existing.tagline);
    const nextCity = d.city ?? String(existing.city);
    const nextNeighborhood = d.neighborhood !== void 0 ? d.neighborhood.includes(",") ? d.neighborhood : `${d.neighborhood}, ${nextCity}` : String(existing.neighborhood);
    const nextRate = d.hourlyRate ?? Number(existing.hourly_rate);
    const nextMinHours = d.minHours ?? Number(existing.min_hours);
    const nextTier = d.vettingTier ?? Number(existing.vetting_tier);
    const nextLabel = d.verificationLabel ?? String(existing.verification_label);
    const nextBio = d.bio ?? String(existing.bio);
    const nextExtendedBio = d.extendedBio ?? (d.bio ?? String(existing.extended_bio || nextBio));
    const nextInterests = d.interests ? JSON.stringify(d.interests) : String(existing.interests_json || "[]");
    const nextPreferredVenues = d.preferredVenues ? JSON.stringify(d.preferredVenues) : String(existing.preferred_venues_json || "[]");
    const nextPublicSpots = d.city ? JSON.stringify(getPublicVenuesForCity(d.city)) : String(existing.public_spots_json || "[]");
    const nextActivities = d.activities ? JSON.stringify(d.activities) : String(existing.activities_json);
    const nextCategories = d.activities ? JSON.stringify(d.activities) : String(existing.activity_categories_json);
    const nextLanguages = d.languages ? JSON.stringify(d.languages) : String(existing.languages_json);
    const nextAvatar = d.avatar ? safeHttpOrRelativeUrl(d.avatar, true) || String(existing.avatar) : String(existing.avatar);
    const nextStatus = d.status ?? String(existing.status);
    const nextSponsored = d.isSponsored !== void 0 ? d.isSponsored ? 1 : 0 : Number(existing.is_sponsored);
    const nextAccepting = d.acceptingBookings !== void 0 ? d.acceptingBookings ? 1 : 0 : Number(existing.accepting_bookings);
    const nextAvailToday = d.availableToday !== void 0 ? d.availableToday ? 1 : 0 : Number(existing.available_today);
    const nextWeekendOnly = d.weekendOnly !== void 0 ? d.weekendOnly ? 1 : 0 : Number(existing.weekend_only);
    db.prepare(`
      UPDATE companions SET
        name = ?, age = ?, tagline = ?, city = ?, neighborhood = ?,
        hourly_rate = ?, min_hours = ?, vetting_tier = ?, verification_label = ?,
        bio = ?, extended_bio = ?, interests_json = ?, preferred_venues_json = ?, public_spots_json = ?,
        activities_json = ?, activity_categories_json = ?,
        languages_json = ?, avatar = ?, status = ?, is_sponsored = ?,
        accepting_bookings = ?, available_today = ?, weekend_only = ?
      WHERE id = ?
    `).run(
      nextName,
      nextAge,
      nextTagline,
      nextCity,
      nextNeighborhood,
      nextRate,
      nextMinHours,
      nextTier,
      nextLabel,
      nextBio,
      nextExtendedBio,
      nextInterests,
      nextPreferredVenues,
      nextPublicSpots,
      nextActivities,
      nextCategories,
      nextLanguages,
      nextAvatar,
      nextStatus,
      nextSponsored,
      nextAccepting,
      nextAvailToday,
      nextWeekendOnly,
      id
    );
    await appendAuditLog(actorName, "COMPANION_UPDATED_BY_ADMIN", "companion", id, `${nextName} (${nextStatus})`);
    return true;
  },
  async deleteAdminCompanion(id, actorName) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from("companions").delete().eq("id", id);
      if (error) throw new Error(error.message);
      await appendAuditLog(actorName, "COMPANION_DELETED", "companion", id, "Removed by administrator");
      return true;
    }
    if (!isSqliteAvailable()) return false;
    const res = db.prepare("DELETE FROM companions WHERE id = ?").run(id);
    if (res.changes === 0) return false;
    await appendAuditLog(actorName, "COMPANION_DELETED", "companion", id, "Removed by administrator");
    return true;
  },
  // ---------------- SUBSCRIPTION PLANS CRUD ----------------
  async listAllPlansAdmin() {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb.from("subscription_plans").select("*").order("sort_order", { ascending: true }).order("monthly_price_inr", { ascending: true });
      if (!data || data.length === 0) return INITIAL_SUBSCRIPTION_PLANS;
      return data.map((p) => ({
        key: String(p.key),
        name: String(p.name),
        audience: p.audience,
        monthlyPriceInr: Number(p.monthly_price_inr),
        annualPriceInr: Number(p.annual_price_inr),
        badge: String(p.badge),
        highlighted: Boolean(p.highlighted),
        enquiriesLimit: Number(p.enquiries_limit),
        features: parseJson(p.features_json, []),
        active: Boolean(p.active),
        description: p.description ? String(p.description) : void 0,
        commissionNote: p.commission_note ? String(p.commission_note) : void 0,
        sortOrder: Number(p.sort_order ?? 100)
      }));
    }
    if (!isSqliteAvailable()) return INITIAL_SUBSCRIPTION_PLANS;
    const rows = db.prepare("SELECT * FROM subscription_plans ORDER BY COALESCE(sort_order, 100) ASC, monthly_price_inr ASC").all();
    return rows.map((p) => ({
      key: String(p.key),
      name: String(p.name),
      audience: p.audience,
      monthlyPriceInr: Number(p.monthly_price_inr),
      annualPriceInr: Number(p.annual_price_inr),
      badge: String(p.badge),
      highlighted: Boolean(p.highlighted),
      enquiriesLimit: Number(p.enquiries_limit),
      features: parseJson(p.features_json, []),
      active: Boolean(p.active),
      description: p.description ? String(p.description) : void 0,
      commissionNote: p.commission_note ? String(p.commission_note) : void 0,
      sortOrder: Number(p.sort_order ?? 100)
    }));
  },
  async upsertPlanAdmin(input, actorName) {
    const rawSlug = `${input.audience}-${input.name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const key = input.key?.trim() || `${rawSlug}-${crypto6.randomBytes(2).toString("hex")}`;
    const plan = {
      key,
      name: input.name,
      audience: input.audience,
      monthlyPriceInr: input.monthlyPriceInr,
      annualPriceInr: input.annualPriceInr,
      badge: input.badge,
      highlighted: input.highlighted,
      enquiriesLimit: input.enquiriesLimit,
      features: input.features,
      active: input.active,
      description: input.description || "",
      commissionNote: input.commissionNote || "",
      sortOrder: input.sortOrder ?? 100
    };
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from("subscription_plans").upsert(
        {
          key: plan.key,
          name: plan.name,
          audience: plan.audience,
          monthly_price_inr: plan.monthlyPriceInr,
          annual_price_inr: plan.annualPriceInr,
          badge: plan.badge,
          highlighted: plan.highlighted,
          enquiries_limit: plan.enquiriesLimit,
          features_json: plan.features,
          active: plan.active,
          description: plan.description || "",
          commission_note: plan.commissionNote || "",
          sort_order: plan.sortOrder ?? 100
        },
        { onConflict: "key" }
      );
      if (error) throw new Error(error.message);
      await appendAuditLog(actorName, "PLAN_UPSERTED", "subscription_plan", plan.key, `${plan.name} \u20B9${plan.monthlyPriceInr}/mo`);
      return plan;
    }
    if (!isSqliteAvailable()) throw new Error("STORAGE_UNAVAILABLE");
    db.prepare(`
      INSERT OR REPLACE INTO subscription_plans (
        key, name, audience, monthly_price_inr, annual_price_inr,
        badge, highlighted, enquiries_limit, features_json, active,
        description, commission_note, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      plan.key,
      plan.name,
      plan.audience,
      plan.monthlyPriceInr,
      plan.annualPriceInr,
      plan.badge,
      plan.highlighted ? 1 : 0,
      plan.enquiriesLimit,
      JSON.stringify(plan.features),
      plan.active ? 1 : 0,
      plan.description || "",
      plan.commissionNote || "",
      plan.sortOrder ?? 100
    );
    await appendAuditLog(actorName, "PLAN_UPSERTED", "subscription_plan", plan.key, `${plan.name} \u20B9${plan.monthlyPriceInr}/mo`);
    return plan;
  },
  async deletePlanAdmin(key, actorName) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("subscription_plans").delete().eq("key", key);
      await appendAuditLog(actorName, "PLAN_DELETED", "subscription_plan", key, "Deleted by administrator");
      return;
    }
    if (isSqliteAvailable()) {
      db.prepare("DELETE FROM subscription_plans WHERE key = ?").run(key);
      await appendAuditLog(actorName, "PLAN_DELETED", "subscription_plan", key, "Deleted by administrator");
    }
  },
  // ---------------- USER NOTIFICATION PREFERENCES & WHATSAPP ----------------
  async getUserNotificationPrefs(userId) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb.from("users").select("phone, whatsapp_opt_in, whatsapp_number").eq("id", userId).maybeSingle();
      if (!data) return { whatsappOptIn: true, whatsappNumber: "" };
      return {
        whatsappOptIn: data.whatsapp_opt_in !== false,
        whatsappNumber: String(data.whatsapp_number || data.phone || "")
      };
    }
    if (!isSqliteAvailable()) return { whatsappOptIn: true, whatsappNumber: "" };
    const row = db.prepare("SELECT phone, whatsapp_opt_in, whatsapp_number FROM users WHERE id = ?").get(userId);
    if (!row) return { whatsappOptIn: true, whatsappNumber: "" };
    return {
      whatsappOptIn: row.whatsapp_opt_in !== 0,
      whatsappNumber: String(row.whatsapp_number || row.phone || "")
    };
  },
  async updateUserNotificationPrefs(userId, whatsappOptIn, whatsappNumber) {
    const cleanPhone = whatsappNumber ? normalizePhone(whatsappNumber) : void 0;
    const sb = getSupabaseAdmin();
    if (sb) {
      const patch = { whatsapp_opt_in: whatsappOptIn };
      if (cleanPhone !== void 0) patch.whatsapp_number = cleanPhone;
      await sb.from("users").update(patch).eq("id", userId);
      return this.getUserNotificationPrefs(userId);
    }
    if (isSqliteAvailable()) {
      if (cleanPhone !== void 0) {
        db.prepare("UPDATE users SET whatsapp_opt_in = ?, whatsapp_number = ? WHERE id = ?").run(
          whatsappOptIn ? 1 : 0,
          cleanPhone,
          userId
        );
      } else {
        db.prepare("UPDATE users SET whatsapp_opt_in = ? WHERE id = ?").run(
          whatsappOptIn ? 1 : 0,
          userId
        );
      }
      return this.getUserNotificationPrefs(userId);
    }
    return { whatsappOptIn, whatsappNumber: cleanPhone || "" };
  },
  // ---------------- NOTIFICATIONS & WHATSAPP DISPATCH ----------------
  async listNotificationsForUser(userId) {
    const prefs = await this.getUserNotificationPrefs(userId);
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb.from("user_notifications").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(40);
      const list2 = !error && data ? data.map(hydrateNotification) : memNotifications.filter((n) => n.userId === userId);
      return {
        notifications: list2,
        unreadCount: list2.filter((n) => !n.read).length,
        ...prefs
      };
    }
    if (!isSqliteAvailable()) {
      const list2 = memNotifications.filter((n) => n.userId === userId);
      return {
        notifications: list2,
        unreadCount: list2.filter((n) => !n.read).length,
        ...prefs
      };
    }
    const rows = db.prepare(
      "SELECT * FROM user_notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 40"
    ).all(userId);
    const list = rows.map(hydrateNotification);
    return {
      notifications: list,
      unreadCount: list.filter((n) => !n.read).length,
      ...prefs
    };
  },
  async markNotificationRead(userId, id) {
    memNotifications = memNotifications.map(
      (n) => n.id === id && n.userId === userId ? { ...n, read: true } : n
    );
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("user_notifications").update({ read: true }).eq("id", id).eq("user_id", userId);
      return;
    }
    if (isSqliteAvailable()) {
      db.prepare("UPDATE user_notifications SET read = 1 WHERE id = ? AND user_id = ?").run(
        id,
        userId
      );
    }
  },
  async markAllNotificationsRead(userId) {
    memNotifications = memNotifications.map(
      (n) => n.userId === userId ? { ...n, read: true } : n
    );
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("user_notifications").update({ read: true }).eq("user_id", userId);
      return;
    }
    if (isSqliteAvailable()) {
      db.prepare("UPDATE user_notifications SET read = 1 WHERE user_id = ?").run(userId);
    }
  },
  async dispatchEventNotification(params) {
    const config = await this.getNotificationConfig();
    const rule = config.rules.find((r) => r.type === params.type);
    if (rule && !rule.enabled && !params.forceInApp && !params.forceWhatsapp) {
      return {
        deliveredInApp: 0,
        whatsappDispatched: 0,
        manualLinksGenerated: 0,
        failedDeliveries: 0,
        logs: []
      };
    }
    const sendInApp = params.forceInApp ?? (rule ? rule.inAppEnabled : true);
    const sendWhatsapp = config.whatsappEnabled && (params.forceWhatsapp ?? (rule ? rule.whatsappEnabled : true));
    const priority = params.priorityOverride || rule?.priority || "normal";
    const rawTitle = params.titleOverride || rule?.titleTemplate || "SathiSarthi Notification";
    const rawBody = params.bodyOverride || rule?.bodyTemplate || "";
    let recipients = [];
    const sb = getSupabaseAdmin();
    if (params.targetAudience === "direct" && params.directPhoneOrEmail) {
      const ident = params.directPhoneOrEmail.trim();
      const normPhone = normalizePhone(ident);
      if (sb) {
        const { data } = ident.includes("@") ? await sb.from("users").select("*").eq("email", ident.toLowerCase()).limit(1) : await sb.from("users").select("*").or(`phone.eq.${normPhone},whatsapp_number.eq.${normPhone}`).limit(1);
        if (data && data.length > 0) {
          recipients = data.map((u) => ({
            id: String(u.id),
            displayName: String(u.display_name || "Member"),
            phone: String(u.whatsapp_number || u.phone || normPhone),
            whatsappOptIn: u.whatsapp_opt_in !== false,
            email: String(u.email || "")
          }));
        }
      } else if (isSqliteAvailable()) {
        const all = db.prepare("SELECT * FROM users WHERE is_deleted = 0").all();
        const found = all.find(
          (u) => String(u.email || "").toLowerCase() === ident.toLowerCase() || normalizePhone(String(u.whatsapp_number || u.phone || "")) === normPhone
        );
        if (found) {
          recipients = [
            {
              id: String(found.id),
              displayName: String(found.display_name || "Member"),
              phone: String(found.whatsapp_number || found.phone || normPhone),
              whatsappOptIn: found.whatsapp_opt_in !== 0,
              email: String(found.email || "")
            }
          ];
        }
      }
      if (recipients.length === 0 && !ident.includes("@")) {
        recipients = [
          {
            id: `direct-${Date.now()}`,
            displayName: "Direct WhatsApp Recipient",
            phone: normPhone || ident,
            whatsappOptIn: true,
            email: ""
          }
        ];
      }
    } else {
      let userRows = [];
      if (sb) {
        let query = sb.from("users").select("*").eq("is_deleted", false);
        if (params.targetUserIds && params.targetUserIds.length > 0) {
          query = query.in("id", params.targetUserIds);
        } else if (params.targetAudience === "customers") {
          query = query.eq("role", "customer");
        } else if (params.targetAudience === "companions") {
          query = query.eq("role", "companion");
        } else if (params.targetAudience === "city" && params.targetCity) {
          query = query.eq("city", params.targetCity);
        }
        const { data } = await query.limit(100);
        userRows = data || [];
      } else if (isSqliteAvailable()) {
        const rows = db.prepare("SELECT * FROM users WHERE is_deleted = 0").all();
        userRows = rows.filter((u) => {
          if (params.targetUserIds && params.targetUserIds.length > 0) {
            return params.targetUserIds.includes(String(u.id));
          }
          if (params.targetAudience === "customers") return u.role === "customer";
          if (params.targetAudience === "companions") return u.role === "companion";
          if (params.targetAudience === "city" && params.targetCity) {
            return u.city === params.targetCity;
          }
          return true;
        });
      }
      recipients = userRows.map((u) => ({
        id: String(u.id),
        displayName: String(u.display_name || "Sathi Member"),
        phone: String(u.whatsapp_number || u.phone || ""),
        whatsappOptIn: u.whatsapp_opt_in !== 0 && u.whatsapp_opt_in !== false,
        email: String(u.email || "")
      }));
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    let deliveredInApp = 0;
    let whatsappDispatched = 0;
    let manualLinksGenerated = 0;
    let failedDeliveries = 0;
    const createdLogs = [];
    for (const r of recipients) {
      const notifId = `ntf-${Date.now()}-${crypto6.randomBytes(3).toString("hex")}`;
      const mergedVars = { ...params.vars || {}, userName: r.displayName };
      const personalTitle = renderNotificationTemplate(rawTitle, mergedVars);
      const personalBody = renderNotificationTemplate(rawBody, mergedVars);
      let waResult = {
        status: "disabled",
        provider: config.whatsappProvider,
        detail: "WhatsApp disabled for this notification type.",
        whatsappLink: ""
      };
      const targetPhone = (r.phone || config.whatsappBusinessNumber || "").trim();
      if (sendWhatsapp) {
        if (!r.whatsappOptIn) {
          waResult = {
            status: "skipped_opt_out",
            provider: config.whatsappProvider,
            detail: "User opted out of WhatsApp notifications.",
            whatsappLink: ""
          };
        } else if (!targetPhone) {
          waResult = {
            status: "skipped_opt_out",
            provider: config.whatsappProvider,
            detail: "No WhatsApp/mobile number configured on member profile or operator settings.",
            whatsappLink: ""
          };
        } else {
          waResult = await dispatchWhatsAppMessage({
            recipientPhone: targetPhone,
            recipientName: r.displayName,
            title: personalTitle,
            body: personalBody,
            provider: config.whatsappProvider,
            webhookUrl: config.whatsappWebhookUrl,
            webhookAuth: config.whatsappWebhookAuth,
            defaultCountryCode: config.whatsappDefaultCountryCode
          });
          if (waResult.status === "sent_cloud_api" || waResult.status === "sent_webhook") {
            whatsappDispatched += 1;
          } else if (waResult.status === "manual_wa_link" || waResult.status === "queued_wa_link") {
            manualLinksGenerated += 1;
          } else if (waResult.status === "failed") {
            failedDeliveries += 1;
          }
        }
      }
      const logRow = {
        id: `walog-${Date.now()}-${crypto6.randomBytes(3).toString("hex")}`,
        notificationId: notifId,
        recipientPhone: targetPhone,
        recipientName: r.displayName,
        type: params.type,
        messageText: `${personalTitle}: ${personalBody}`,
        status: waResult.status,
        provider: waResult.provider,
        detail: waResult.detail,
        whatsappLink: waResult.whatsappLink,
        createdAt: now
      };
      createdLogs.push(logRow);
      memWhatsappLogs = [logRow, ...memWhatsappLogs].slice(0, 100);
      if (sendInApp && !r.id.startsWith("direct-")) {
        const notifRec = {
          id: notifId,
          userId: r.id,
          type: params.type,
          title: personalTitle,
          body: personalBody,
          priority,
          ctaLabel: params.ctaLabel || rule?.ctaLabel,
          ctaRoute: params.ctaRoute || rule?.ctaRoute,
          read: false,
          whatsappStatus: waResult.status,
          whatsappLink: waResult.whatsappLink || void 0,
          createdAt: now
        };
        memNotifications = [notifRec, ...memNotifications].slice(0, 200);
        deliveredInApp += 1;
        if (sb) {
          await sb.from("user_notifications").insert({
            id: notifRec.id,
            user_id: notifRec.userId,
            type: notifRec.type,
            title: notifRec.title,
            body: notifRec.body,
            priority: notifRec.priority,
            cta_label: notifRec.ctaLabel || "",
            cta_route: notifRec.ctaRoute || "",
            read: false,
            whatsapp_status: notifRec.whatsappStatus,
            whatsapp_link: notifRec.whatsappLink || "",
            created_at: now
          });
        } else if (isSqliteAvailable()) {
          db.prepare(`
            INSERT INTO user_notifications (
              id, user_id, type, title, body, priority, cta_label, cta_route, read, whatsapp_status, whatsapp_link, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)
          `).run(
            notifRec.id,
            notifRec.userId,
            notifRec.type,
            notifRec.title,
            notifRec.body,
            notifRec.priority,
            notifRec.ctaLabel || "",
            notifRec.ctaRoute || "",
            notifRec.whatsappStatus,
            notifRec.whatsappLink || "",
            now
          );
        }
      }
      if (sendWhatsapp) {
        if (sb) {
          await sb.from("whatsapp_dispatch_logs").insert({
            id: logRow.id,
            notification_id: notifId,
            recipient_phone: logRow.recipientPhone,
            recipient_name: logRow.recipientName,
            type: logRow.type,
            message_text: logRow.messageText,
            status: logRow.status,
            provider: logRow.provider,
            detail: logRow.detail,
            whatsapp_link: logRow.whatsappLink || "",
            created_at: now
          });
        } else if (isSqliteAvailable()) {
          db.prepare(`
            INSERT INTO whatsapp_dispatch_logs (
              id, notification_id, recipient_phone, recipient_name, type, message_text, status, provider, detail, whatsapp_link, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            logRow.id,
            notifId,
            logRow.recipientPhone,
            logRow.recipientName,
            logRow.type,
            logRow.messageText,
            logRow.status,
            logRow.provider,
            logRow.detail,
            logRow.whatsappLink || "",
            now
          );
        }
      }
    }
    return {
      deliveredInApp,
      whatsappDispatched,
      manualLinksGenerated,
      failedDeliveries,
      logs: createdLogs
    };
  },
  async retryWhatsappLog(logId, actorName) {
    const { config, dispatchLogs } = await this.getNotificationsCenterAdmin();
    const existing = dispatchLogs.find((l) => l.id === logId);
    if (!existing) return null;
    const [titlePart, ...bodyParts] = existing.messageText.split(": ");
    const waResult = await dispatchWhatsAppMessage({
      recipientPhone: existing.recipientPhone || config.whatsappBusinessNumber,
      recipientName: existing.recipientName || "Member",
      title: titlePart || "SathiSarthi Update",
      body: bodyParts.join(": ") || existing.messageText,
      provider: config.whatsappProvider,
      webhookUrl: config.whatsappWebhookUrl,
      webhookAuth: config.whatsappWebhookAuth,
      defaultCountryCode: config.whatsappDefaultCountryCode
    });
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from("whatsapp_dispatch_logs").update({
        status: waResult.status,
        provider: waResult.provider,
        detail: `Retry by ${actorName}: ${waResult.detail}`,
        whatsapp_link: waResult.whatsappLink || existing.whatsappLink || ""
      }).eq("id", logId);
    } else if (isSqliteAvailable()) {
      db.prepare(
        `UPDATE whatsapp_dispatch_logs SET status = ?, provider = ?, detail = ?, whatsapp_link = ? WHERE id = ?`
      ).run(
        waResult.status,
        waResult.provider,
        `Retry by ${actorName}: ${waResult.detail}`,
        waResult.whatsappLink || existing.whatsappLink || "",
        logId
      );
    }
    await appendAuditLog(actorName, "WHATSAPP_RETRY_DISPATCHED", "whatsapp_dispatch_logs", logId, waResult.status);
    return {
      ...existing,
      status: waResult.status,
      provider: waResult.provider,
      detail: `Retry by ${actorName}: ${waResult.detail}`,
      whatsappLink: waResult.whatsappLink || existing.whatsappLink
    };
  },
  async getNotificationsCenterAdmin() {
    const config = await this.getNotificationConfig();
    const whatsappCloudConfigured = isWhatsAppCloudApiConfigured();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb.from("whatsapp_dispatch_logs").select("*").order("created_at", { ascending: false }).limit(50);
      const dispatchLogs = !error && data ? data.map(hydrateWhatsappLog) : memWhatsappLogs;
      return { config, dispatchLogs, whatsappCloudConfigured };
    }
    if (!isSqliteAvailable()) {
      return { config, dispatchLogs: memWhatsappLogs, whatsappCloudConfigured };
    }
    const rows = db.prepare("SELECT * FROM whatsapp_dispatch_logs ORDER BY created_at DESC LIMIT 50").all();
    return {
      config,
      dispatchLogs: rows.map(hydrateWhatsappLog),
      whatsappCloudConfigured
    };
  },
  async recordBroadcastAudit(actorName, summary) {
    await appendAuditLog(actorName, "NOTIFICATION_BROADCAST_SENT", "notification", "broadcast", summary);
  }
};

// server/seoHtml.ts
import fs3 from "node:fs";
import path3 from "node:path";

// src/data/legalDocuments.ts
function formatIdentityField(value, fallbackLabel = "Pending Operator Configuration") {
  return value && value.trim().length > 0 ? value.trim() : `[${fallbackLabel}]`;
}
function buildAllLegalDocuments(params) {
  const { identity, paymentConfig, paymentMode = "sandbox" } = params;
  const entityDisplay = identity.legalEntityName ? `${identity.legalEntityName}${identity.legalEntityType ? ` (${identity.legalEntityType})` : ""}` : `${identity.brandName} Platform Operator [Business Entity Configuration Pending]`;
  const jurisdictionDisplay = identity.governingJurisdiction || "[Governing Indian State/City Jurisdiction Pending Configuration]";
  const supportEmailDisplay = formatIdentityField(identity.supportEmail, "Support Email Pending Configuration");
  const refundEmailDisplay = formatIdentityField(identity.refundEmail, "Refund Email Pending Configuration");
  const privacyEmailDisplay = formatIdentityField(identity.privacyEmail, "Privacy Email Pending Configuration");
  const grievanceOfficerDisplay = identity.grievanceOfficerName ? `${identity.grievanceOfficerName} (${identity.grievanceOfficerDesignation})` : "[Grievance Officer Details Pending Configuration]";
  const paymentModeLabel = paymentMode === "live" ? "Live Razorpay Checkout / Manual UPI Verification (per method selected)" : "Sandbox / Test Mode + Manual UPI Verification Pending Mode (no live gateway charge occurs in sandbox mode)";
  return {
    terms: {
      key: "terms",
      shortLabel: "Terms & Conditions",
      path: "/terms",
      title: "Terms & Conditions of Use",
      subtitle: "Contractual marketplace terms governing customer bookings, verified companion listings, payments, safety rules, and dispute resolution on SathiSarthi.",
      summaryPoints: [
        "18+ adults only; strictly platonic social hangouts in open public venues.",
        "SathiSarthi operates as a marketplace intermediary connecting customers with independent companions.",
        "All prices, platform service fees, and GST are itemized transparently prior to payment authorization."
      ],
      sections: [
        {
          id: "introduction",
          heading: "1. Introduction & Acceptance",
          paragraphs: [
            `Welcome to ${identity.brandName} (${identity.tagline}), accessible at ${identity.websiteUrl}. These Terms & Conditions govern your access to and use of our website, web application, booking tools, moderated messaging, and related services.`,
            `Operator Identity: ${entityDisplay}. By creating an account, browsing companion listings, submitting an onboarding application, or initiating a booking, you agree to be bound by these Terms, our Privacy Policy (/privacy), Cancellation & Refund Policy (/cancellation-refund-policy), Disclaimer (/disclaimer), and Community Guidelines (/community-guidelines).`
          ]
        },
        {
          id: "eligibility",
          heading: "2. Eligibility (18+ Adults Only)",
          paragraphs: [
            "Access to SathiSarthi accounts, bookings, and companion hosting is strictly limited to individuals who are at least 18 years of age and legally competent to enter into a binding contract under the Indian Contract Act, 1872."
          ],
          bullets: [
            "Minors (persons under 18 years) are strictly prohibited from creating accounts, booking companions, or accompanying meetups.",
            "You must provide accurate registration information and complete applicable identity/liveness verification steps.",
            "Impersonation, forged identity credentials, and misleading profile representations result in immediate termination."
          ]
        },
        {
          id: "nature-of-platform",
          heading: "3. Nature of the Marketplace & Strictly Platonic Boundaries",
          paragraphs: [
            "SathiSarthi acts as an online marketplace intermediary that connects registered customers with independent companion hosts for respectful, non-romantic, strictly platonic social company in public places (such as open caf\xE9s, cinemas, bookstores, heritage walks, art galleries, shopping malls, and formal social events).",
            "SathiSarthi is not a dating platform, matrimonial bureau, adult entertainment site, or escort agency. At the same time, paid bookings are genuine commercial service transactions subject to transparent pricing, tax invoicing rules where applicable, and consumer protection disclosures."
          ],
          bullets: [
            "Strictly prohibited: sexual services, paid intimacy, erotic content, escort arrangements, exploitation, coercion, harassment, or any unlawful act.",
            "Every session must take place solely in open, accessible public venues \u2014 private apartments, residences, closed rooms, and hotel rooms are forbidden."
          ]
        },
        {
          id: "user-accounts",
          heading: "4. User Accounts, Security & Deletion",
          paragraphs: [
            "You may register using Email + Password, Mobile (+91) + Password / OTP, or an Anonymous 18+ Visitor session with limited features. You are solely responsible for maintaining confidentiality of your credentials and all activities occurring under your session."
          ],
          bullets: [
            "Do not create duplicate accounts to bypass a suspension, block, or booking restriction.",
            "SathiSarthi reserves the right to restrict booking access, suspend, or permanently terminate accounts exhibiting policy violations, chargeback abuse, or safety risks.",
            "You may export your personal data in JSON format from Dashboard \u2192 Trust & KYC Tiers or request permanent account erasure at /delete-account."
          ]
        },
        {
          id: "companion-responsibilities",
          heading: "5. Companion Host Responsibilities (Summary)",
          paragraphs: [
            "Companions operate as independent service providers rather than employees or agents of SathiSarthi. Additional detailed terms apply under /companion-terms."
          ],
          bullets: [
            "Maintain accurate photographs, biographical details, city hub, languages, hourly rates, and real-time booking availability.",
            "Abide strictly by public-venue rules, polite platonic etiquette, and platform moderation checks.",
            "Never solicit cash-at-table payments, private phone numbers, off-platform chat handles, or private locations."
          ]
        },
        {
          id: "booking-conditions",
          heading: "6. Booking Lifecycle, Rescheduling & Verification",
          paragraphs: [
            "Bookings follow a defined server-validated state lifecycle: Requested \u2192 Upcoming \u2192 Live (verified public venue arrival) \u2192 Past (completed), or Cancelled / Declined."
          ],
          bullets: [
            `Minimum session duration (${paymentConfig.minBookingHours} hours default) and hourly rate (\u20B9${paymentConfig.platformFeeInr ? "transparent INR rate" : "per host listing"}) are shown before confirmation.`,
            "Overlap protection prevents double-booking an identical companion date and start-time slot.",
            "Rescheduling is available through Dashboard while a booking remains Upcoming, subject to companion availability and absence of slot conflicts.",
            "If a participant fails to appear at the agreed public venue without prior cancellation notice, moderation review applies per the Cancellation & Refund Policy."
          ]
        },
        {
          id: "pricing-and-payments",
          heading: "7. Pricing, Taxes, Memberships & Active Payment Modes",
          paragraphs: [
            `Total checkout amounts are computed server-side from the companion's hourly rate multiplied by booked hours, plus the configured platform service fee (currently \u20B9${paymentConfig.platformFeeInr}) and applicable GST on the platform fee (currently ${paymentConfig.gstPercent}%). Zero undisclosed fees are added after confirmation.`,
            `Current Deployment Payment Mode: ${paymentModeLabel}. Manual UPI / bank reference submissions remain marked "pending_verification" until independently verified by an administrator.`,
            "Customer and Companion membership plans (Monthly or Annual cycles) operate on explicit term activation / one-time checkout orders without forced recurring auto-debit traps. Active memberships can be cancelled or downgraded cleanly in one click.",
            "For failed transactions, duplicate debits, or settlement discrepancies, contact us immediately at " + refundEmailDisplay + " or via /contact with your order ID and UTR."
          ]
        },
        {
          id: "refunds-cross-ref",
          heading: "8. Cancellations & Refunds",
          paragraphs: [
            "All booking cancellations, companion declines, membership cancellations, duplicate payment reversals, and refund timelines are governed exclusively by our Cancellation & Refund Policy (/cancellation-refund-policy). Nothing in these Terms overrides your statutory rights under that policy or Indian consumer law."
          ]
        },
        {
          id: "reviews-ugc",
          heading: "9. Reviews & User-Generated Content",
          paragraphs: [
            "Completed meetup reviews (/review) may only be submitted by genuine participants for real bookings. Fake, coerced, defamatory, or sexually explicit reviews are prohibited and subject to moderation removal. Users grant SathiSarthi a limited license to display uploaded profile images and permitted descriptions strictly to operate and moderate the marketplace, and warrant they hold legal rights to any media uploaded."
          ]
        },
        {
          id: "safety-conduct",
          heading: "10. Prohibited Conduct & Safety Enforcement",
          paragraphs: [
            "Harassment, stalking, doxxing, non-consensual photography, threats, extortion, impersonation, fraudulent UTR submissions, private hotel/home requests, or bypassing moderated chat via personal numbers will result in immediate account suspension and potential reporting to appropriate legal authorities."
          ]
        },
        {
          id: "disputes-and-law",
          heading: "11. Restrictions, Appeals, Liability & Governing Law",
          paragraphs: [
            "Members restricted or suspended by moderation may submit a written appeal within 15 days through our Grievance Redressal Desk (/contact).",
            "To the maximum extent permitted under applicable law, SathiSarthi does not waive mandatory statutory consumer rights, liability for intentional misconduct, or statutory obligations that cannot legally be excluded. Subject to mandatory consumer protections, SathiSarthi\u2019s aggregate contractual liability arising from any single booking shall not exceed the total fees actually paid through the platform for that booking.",
            `These Terms are governed by the laws of India, with exclusive jurisdiction vested in competent courts at ${jurisdictionDisplay}.`
          ]
        }
      ]
    },
    privacy: {
      key: "privacy",
      shortLabel: "Privacy Policy",
      path: "/privacy",
      title: "Privacy Policy & DPDP Act 2023 Compliance Notice",
      subtitle: "Exact transparency on what personal data SathiSarthi collects in code, why we collect it, our audited service providers, location behavior, and your DPDP rights.",
      summaryPoints: [
        "We do not publish personal phone numbers, legal names, Aadhaar numbers, or home addresses on public companion pages.",
        'GPS location is requested ONLY when you tap "Locate Me" or "Venue Check-In" \u2014 zero continuous background GPS tracking.',
        "No Google Analytics, Facebook/Meta ad pixels, or third-party behavioral advertising trackers are active."
      ],
      sections: [
        {
          id: "data-collected",
          heading: "1. Exact Information Collected in Our Systems",
          paragraphs: [
            `Data Fiduciary Notice: ${entityDisplay}. Privacy Inquiries: ${privacyEmailDisplay}. Based on a direct audit of SathiSarthi\u2019s database schema and APIs, we process only the following categories:`
          ],
          bullets: [
            "Account Information: Display alias, optional legal name (private), email address, mobile number (+91), hashed password (scrypt salted digest), age affirmation, platonic consent flag, account role, and session token hashes.",
            "Profile Information: Gender, age (18+), pronouns, date of birth (if provided), city hub, broad neighborhood area, pincode, bio, profession, interests, languages, looking-for note, uploaded avatar/gallery images, and companion activity schedules.",
            "Identity & Verification Records: Verification tier, KYC status (Pending / Under Review / KYC Verified / Suspended), facial liveness completion boolean, and moderation notes. Raw government ID scans are not exposed on public companion directories.",
            "Location Information: Broad metro hub & selected public venue coordinates are used for discovery and maps. Browser GPS geolocation (navigator.geolocation.getCurrentPosition) is invoked strictly on explicit user action when checking proximity or logging a venue check-in. Continuous background GPS tracking is not performed.",
            "Transaction Records: Booking IDs, duration, itemized INR fee & GST breakdown, Razorpay order/payment IDs (when live Razorpay is active), submitted manual UPI UTR numbers, optional uploaded payment receipts, refund records, and membership plan history.",
            "Communications & Safety Records: Moderated in-app chat messages (automatically filtered for phone numbers and off-app phrases), WhatsApp alert opt-in preference & mobile number, user safety reports, submitted evidence images, block lists, emergency contact name/number (optional), support tickets, and admin audit logs."
          ]
        },
        {
          id: "data-usage",
          heading: "2. How Your Personal Data Is Used",
          paragraphs: [
            "We process personal data strictly under consent and legitimate marketplace necessity under India\u2019s Digital Personal Data Protection (DPDP) Act, 2023:"
          ],
          bullets: [
            "Account creation, cryptographic authentication, and session security.",
            "Rendering public companion discovery profiles (display alias, city, broad neighborhood, rates \u2014 excluding private contact details).",
            "Enforcing slot conflict checks, computing itemized pricing, verifying manual/gateway payments, and issuing refunds.",
            "Running deterministic safety moderation on chat messages and maintaining safety block/report workflows.",
            "Sending transactional booking or safety updates in-app or via user-approved WhatsApp preferences.",
            "Fulfilling statutory tax, accounting, fraud-prevention, and lawful compliance obligations."
          ]
        },
        {
          id: "third-parties",
          heading: "3. Audited Third-Party Service Providers & Data Sharing",
          paragraphs: [
            "We never sell your personal data to brokers or marketers. Only the following technical service providers receive limited data strictly necessary to operate SathiSarthi (and only when configured):"
          ],
          bullets: [
            "Supabase (PostgreSQL Database, Authentication & Storage): Stores application records, auth accounts (when Email/Phone OTP or Supabase Auth is used), and uploaded media under Row-Level Security.",
            "Vercel Inc. (Cloud Hosting & Serverless Edge): Serves the web interface and serverless Express API runtime and standard HTTP security logs.",
            "Razorpay Software Pvt. Ltd. (Payment Processing \u2014 when Live Keys Configured): Receives order amount (INR), receipt reference, and user ID metadata solely to process authorized checkout payments or refunds.",
            "Map & Tile Providers (Carto / OpenStreetMap / Esri / OpenTopoMap, or Google Maps / Mapbox / MapTiler / Stadia Maps if selected by Admin): Receive tile viewport coordinates and map display requests; your private identity is not transmitted to map tile servers.",
            "WhatsApp Delivery (User-initiated wa.me links by default; Meta WhatsApp Cloud API or configured HTTPS webhook only if enabled by Operator): Delivers booking/safety alerts to opted-in phone numbers.",
            "Google Fonts CDN: Serves interface typography fonts; no personal account profile fields are shared.",
            "No Ad Pixels or Behavioral Analytics: SathiSarthi does not embed Google Analytics, Meta Pixel, or third-party ad-retargeting trackers. Local browser storage (localStorage / PWA cache) stores theme preference and session auth tokens while explicitly excluding private API responses."
          ]
        },
        {
          id: "security-retention",
          heading: "4. Data Security & Retention Periods",
          paragraphs: [
            "Passwords are salted and hashed using Node.js scrypt; session tokens are HMAC-SHA256 signed and stored as SHA-256 hashes; database tables enforce Supabase Row-Level Security. Account & profile data are retained while your account remains active. Financial order, refund, and safety audit ledgers required under statutory Indian tax and dispute rules may be retained in anonymized or restricted archival form even after profile deletion."
          ]
        },
        {
          id: "dpdp-rights",
          heading: "5. Your Rights Under India DPDP Act 2023",
          paragraphs: [
            "Every registered member holds clear self-service rights:"
          ],
          bullets: [
            "Right to Access & Portability: Download a complete JSON copy of your profile, bookings, reports, and messages anytime inside Dashboard \u2192 Trust & KYC Tiers.",
            "Right to Correction & Withdrawal: Update or remove profile fields, photos, and WhatsApp preferences anytime inside Dashboard \u2192 Profile Studio.",
            "Right to Erasure: Permanently delete your account & profile credentials in 1 click inside Dashboard or submit a public erasure request at /delete-account.",
            `Right to Grievance Redressal: Escalate any privacy concern directly to ${grievanceOfficerDisplay} at ${privacyEmailDisplay}.`
          ]
        }
      ]
    },
    "cancellation-refund-policy": {
      key: "cancellation-refund-policy",
      shortLabel: "Cancellation & Refunds",
      path: "/cancellation-refund-policy",
      title: "Cancellation, Refund & Settlement Policy",
      subtitle: "Clear, non-deceptive rules for booking cancellations, companion no-shows, failed/duplicate payments, membership plans, and refund timelines.",
      summaryPoints: [
        "Cancel 4+ hours before scheduled start time for a 100% booking refund.",
        "If a companion declines or cancels an upcoming slot, you receive an automatic 100% refund.",
        "Memberships cancel cleanly in 1 click without retention tricks or dark patterns."
      ],
      sections: [
        {
          id: "booking-cancellations",
          heading: "1. Physical Social Hangout Bookings",
          paragraphs: [
            "Because companion time slots are reserved exclusively upon confirmation, fair cancellation windows protect both customers and independent hosts:"
          ],
          bullets: [
            "4 Hours or More Before Start Time: Eligible for a 100% refund of the total booking amount paid.",
            "Companion Decline or Cancellation: If your selected companion declines a request or becomes unavailable before session start, 100% of the amount paid is refunded automatically.",
            "Less Than 4 Hours Before Start / Customer No-Show: Late cancellations or unnotified no-shows after arriving at/starting the window are reviewed case-by-case; platform service fees and host compensation for blocked time may be retained where the host arrived on time at the verified public venue.",
            "Early Termination Due to Boundary Violation: If a meetup ends early because one participant violated the Strictly Platonic Charter, Safety Team investigation determines full refund (to affected victim) and potential permanent ban of the offender."
          ]
        },
        {
          id: "payment-modes-refunds",
          heading: "2. Sandbox vs Manual UPI vs Live Razorpay Refunds",
          paragraphs: [
            `Current Platform Payment Mode: ${paymentModeLabel}. Refunds behave transparently according to the method actually used:`
          ],
          bullets: [
            "Sandbox / Test Mode Bookings: Marked immediately as refunded in the booking/payment ledger because no real bank money was debited.",
            "Live Razorpay Payments (Cards / UPI / NetBanking): Refunds are initiated via Razorpay Refund API back to the original payment source and typically reflect in 3\u20137 business days depending on your issuing bank.",
            "Verified Manual UPI / QR Transfers: Once verified by Admin, refunds are returned via UPI/IMPS within 3\u20135 business days after verification of source UTR and payee details."
          ]
        },
        {
          id: "failed-duplicate",
          heading: "3. Failed or Duplicate Transactions",
          paragraphs: [
            "If money was debited from your bank account during a failed booking request or charged twice for the same booking ID, share your Booking ID, Order ID, and bank UTR/RRN to " + refundEmailDisplay + " or via /contact. Confirmed duplicate debits are reconciled and reversed in full."
          ]
        },
        {
          id: "memberships",
          heading: "4. Membership & Subscription Cancellation Rules",
          paragraphs: [
            "Customer and Companion membership plans are billed strictly for the chosen monthly or annual term on explicit confirmation \u2014 without deceptive auto-renewal traps. You may downgrade or cancel your plan anytime in 1 click. Unused inquiry credits expire at the end of the active term; where an accidental paid plan purchase has zero inquiry/booking usage within 48 hours of payment, contact " + refundEmailDisplay + " for a full courtesy reversal review."
          ]
        }
      ]
    },
    disclaimer: {
      key: "disclaimer",
      shortLabel: "Disclaimer",
      path: "/disclaimer",
      title: "Platform, Verification & Liability Disclaimer",
      subtitle: "Honest disclosures on intermediary role, scope of verification checks, payment mode status, personal safety responsibility, and cultural disambiguation.",
      summaryPoints: [
        "KYC & Liveness badges confirm checks performed at a point in time \u2014 never an absolute guarantee of future human conduct.",
        "SathiSarthi is not a dating, matrimony, or adult service, and has no affiliation with unrelated anime/manga franchises.",
        "Sandbox/test checkout mode never processes live funds until production payment gateway keys are configured."
      ],
      sections: [
        {
          id: "intermediary-role",
          heading: "1. Marketplace Intermediary Role",
          paragraphs: [
            "SathiSarthi provides software technology enabling adults (18+) to discover and schedule platonic public hangouts with independent companion hosts. Companions are independent third parties and are not employees, legal representatives, medical professionals, or security personnel of SathiSarthi."
          ]
        },
        {
          id: "verification-limits",
          heading: "2. Scope & Limits of Verification Badges",
          paragraphs: [
            'Verification labels such as "Tier 1", "Tier 2 DigiLocker ID", "Tier 3 3D Liveness", or "Tier 4" indicate specific identity or moderation checks completed at a point in time based on submitted documents and user affirmations. No digital identity verification check can predict or guarantee real-world conduct, criminal background completeness across every jurisdiction, or personal safety.',
            "Every participant must exercise ordinary personal judgment: always meet in busy public places, arrange independent transportation, tell a trusted friend where you are meeting, and leave immediately if you ever feel uncomfortable."
          ]
        },
        {
          id: "payment-disclosure",
          heading: "3. Payment & Settlement Disclosure",
          paragraphs: [
            'Words such as "Protected Hold" or "Escrow Ledger" inside booking summaries refer solely to internal platform booking-state tracking and settlement timing rules until meetup completion \u2014 SathiSarthi does not claim to be an RBI-licensed banking institution or statutory financial escrow trustee unless explicitly stated with regulated bank nodal agreements in production.',
            `Where live payment gateway credentials are unconfigured (${paymentModeLabel}), test-mode orders simulate authorization strictly for evaluation and no real money is debited.`
          ]
        },
        {
          id: "pop-culture",
          heading: "4. No Affiliation With Unrelated Fictional Media",
          paragraphs: [
            "Editorial guides mentioning Japanese rental companion culture or popular fiction (such as Kanojo, Okarishimasu / Rent-a-Girlfriend manga and anime) are purely educational cultural comparisons. SathiSarthi is an independent Indian social companionship platform with no commercial affiliation to manga creators, anime studios, or external streaming websites."
          ]
        }
      ]
    },
    "community-guidelines": {
      key: "community-guidelines",
      shortLabel: "Community Guidelines",
      path: "/community-guidelines",
      title: "Community Guidelines & Strictly Platonic Charter",
      subtitle: "Clear, non-negotiable standards of conduct keeping every hangout friendly, inclusive, public, and respectful across all members.",
      summaryPoints: [
        "100% Strictly Platonic \u2014 zero romance, zero sexual content, zero adult/escort solicitation.",
        "100% Public Places Only \u2014 open caf\xE9s, malls, cinemas, galleries & formal public venues.",
        "Zero-Judgement Inclusion \u2014 full respect & zero outing across our LGBTQ+ Safe Circle & all communities."
      ],
      sections: [
        {
          id: "public-only",
          heading: "1. Public Venues Only \u2014 Zero Exceptions",
          paragraphs: [
            "All meetups must start, take place, and end inside visible public establishments (open caf\xE9s, bookstores, restaurants, cinemas, shopping arcades, museums, cultural auditoriums, or public banquet halls). Private homes, hostels, apartments, hotel rooms, parked vehicles, and closed-door spaces are strictly forbidden."
          ]
        },
        {
          id: "strictly-platonic",
          heading: "2. Strictly Platonic Boundaries",
          paragraphs: [
            "SathiSarthi exists solely for friendly social companionship (coffee talks, movies, shopping opinions, heritage walks, event plus-ones). Asking for or offering romantic relationships, kissing, physical intimacy, erotic photos, massages, or adult services will lead to immediate permanent account ban."
          ]
        },
        {
          id: "lgbtq-inclusion",
          heading: "3. LGBTQ+ Safe Circle & Anti-Harassment Standards",
          paragraphs: [
            "SathiSarthi\u2019s LGBTQ+ Safe Circle welcomes Gay, Lesbian, Bisexual, Transgender, Non-Binary, Queer, and Ally adults on equal terms of dignity. Discrimination, slurs, outing someone\u2019s identity without consent, deadnaming, or disrespectful probing is strictly prohibited."
          ]
        },
        {
          id: "right-to-decline",
          heading: "4. Right to Decline, Block, or End a Session",
          paragraphs: [
            "Both customers and companion hosts hold an unconditional right to decline a booking request, block another user, or walk out of a public venue immediately if boundaries, tone, or safety feel compromised. Use the 1-tap Report & SOS tools in Dashboard anytime."
          ]
        },
        {
          id: "no-circumvention",
          heading: "5. Keep Communication & Payments Inside SathiSarthi",
          paragraphs: [
            "Do not share personal mobile numbers, private WhatsApp handles, or demand direct cash payments during booking setup. Moderated in-app chat protects both sides and preserves audit proof in case of disputes."
          ]
        }
      ]
    },
    contact: {
      key: "contact",
      shortLabel: "Contact & Grievance",
      path: "/contact",
      title: "Contact Us & Statutory Grievance Redressal",
      subtitle: "Official support channels, refund inquiries, privacy requests, and IT Rules 2021 / DPDP Act 2023 Grievance Officer details.",
      summaryPoints: [
        "Use the verified channels below \u2014 or submit an instant tracked Trust Desk Ticket right on this page.",
        "Statutory Grievance SLA: 24-hour complaint acknowledgement and resolution within 15 days.",
        "Never send sensitive bank PINs, OTPs, or Aadhaar files via unencrypted third-party chats."
      ],
      sections: [
        {
          id: "identity-summary",
          heading: "1. Business & Operator Identity Disclosure",
          paragraphs: [
            identity.isConfigured ? `Platform Operator: ${entityDisplay}. Registered Office: ${identity.registeredAddress}. Principal Place of Business: ${identity.principalPlaceOfBusiness}.${identity.gstin ? ` GSTIN: ${identity.gstin}.` : ""}` : "Operator Business Identity Notice: Registered legal entity name, registered corporate address, public support email, and statutory Grievance Officer credentials are currently pending final operator verification in environment configuration. No unverified sample company name or office address is claimed on this page."
          ]
        },
        {
          id: "departments",
          heading: "2. Dedicated Support & Compliance Channels",
          paragraphs: [
            "Reach the appropriate desk based on your inquiry:"
          ],
          bullets: [
            `General Customer & Companion Support: ${supportEmailDisplay}`,
            `Cancellations, Refunds & Duplicate Debits: ${refundEmailDisplay}`,
            `Privacy, Data Export & DPDP Erasure Requests: ${privacyEmailDisplay}`,
            `Customer Support Helpline: ${formatIdentityField(identity.supportPhone, "Verified Support Phone Pending Configuration")}`,
            "In-Platform Self-Service: Log in and visit Dashboard \u2192 Trust & KYC Tiers or submit a Priority Support Ticket via the form on this page."
          ]
        },
        {
          id: "grievance-officer",
          heading: "3. Statutory Grievance Officer (IT Rules 2021 & DPDP Act 2023)",
          paragraphs: [
            `Grievance Officer: ${grievanceOfficerDisplay}. Contact Email: ${formatIdentityField(identity.grievanceOfficerEmail, "Grievance Email Pending Configuration")}.`,
            "In compliance with the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021 and the Digital Personal Data Protection Act, 2023: complaints regarding unlawful content, impersonation, safety boundaries, or personal data processing are acknowledged within 24 hours and resolved within 15 days from receipt."
          ]
        }
      ]
    },
    "companion-terms": {
      key: "companion-terms",
      shortLabel: "Companion Terms",
      path: "/companion-terms",
      title: "Companion / Service Provider Terms",
      subtitle: "Clear operating agreement for independent Companion Hosts listing public social hangout services on SathiSarthi.",
      summaryPoints: [
        "Companions act as independent hosts (not SathiSarthi employees) setting their own hourly INR rate & availability.",
        "All new companion listings undergo moderation review before public publication.",
        "Hosts retain 88%\u201394% share (per active host tier) settled post-completion and payment verification."
      ],
      sections: [
        {
          id: "independent-status",
          heading: "1. Independent Host Relationship",
          paragraphs: [
            "By applying through /become-a-companion or operating via Host Studio (/dashboard), you affirm that you are an independent adult (18+) service provider choosing your own schedule, city hub, preferred public venues, and hourly INR rate. Nothing in these terms creates an employment, agency, partnership, or joint-venture relationship with SathiSarthi."
          ]
        },
        {
          id: "truthful-listings",
          heading: "2. Profile Accuracy & Media Rights",
          paragraphs: [
            "You must use recent, authentic photos of yourself and accurate descriptions of your languages, city neighborhood, and hangout activities. Stock photos, heavily altered misleading imagery, or impersonating another individual will lead to immediate rejection or permanent removal."
          ]
        },
        {
          id: "fees-payouts",
          heading: "3. Service Commissions, Taxes & Payout Settlement",
          paragraphs: [
            "Customers pay the hourly service rate plus itemized platform service fees and GST. SathiSarthi deducts the transparent host commission matching your active Companion Plan (e.g., 12% on Verified Host Starter or 6% on Pro Cultural Host, configurable per plan terms) from the host fee component prior to settlement.",
            `Payouts are processed only for verified, completed bookings after payment settlement confirmation (${paymentModeLabel}). You are independently responsible for reporting and paying any applicable personal income taxes or GST required under Indian law on your host earnings.`
          ]
        },
        {
          id: "safety-conduct-hosts",
          heading: "4. Mandatory Public-Venue & Anti-Circumvention Standards",
          paragraphs: [
            "Companions must refuse any customer request involving private apartments, hotels, late-night isolated locations, romantic/sexual favors, or direct cash/UPI payments outside the platform checkout flow. Report suspicious requests immediately via Dashboard Safety Tools."
          ]
        },
        {
          id: "moderation-appeals",
          heading: "5. Listing Approval, Suspension & Appeal Rights",
          paragraphs: [
            'New host applications start in "pending_review" until approved by a Trust Moderator or Owner. SathiSarthi may pause ("changes_requested") or suspend a listing following unresolved safety complaints, high no-show rates, or guideline breaches. Hosts may submit clarifying documentation or appeals via /contact within 15 days.'
          ]
        }
      ]
    }
  };
}

// src/utils/seoManager.ts
function parseLocationToRoute(pathnameOrUrl, allCompanions = [], search = "") {
  let rawPath = pathnameOrUrl || "/";
  let rawSearch = search || "";
  if (rawPath.includes("?")) {
    const idx = rawPath.indexOf("?");
    if (!rawSearch) rawSearch = rawPath.slice(idx);
    rawPath = rawPath.slice(0, idx);
  }
  const clean = rawPath.trim().replace(/\/+$/, "").toLowerCase() || "/";
  const params = new URLSearchParams(rawSearch.startsWith("?") ? rawSearch.slice(1) : rawSearch);
  const searchQuery = params.get("q")?.trim() || void 0;
  if (clean === "/" || clean === "/login" || clean === "/signin" || clean === "/signup" || clean === "/register") {
    return { route: "home" };
  }
  if (clean === "/companions") return { route: "explore", searchQuery };
  if (clean === "/checkout") return { route: "checkout" };
  if (clean === "/dashboard") return { route: "operations" };
  if (clean === "/notifications" || clean === "/dashboard/notifications") {
    return { route: "operations", opsTab: "notifications" };
  }
  if (clean === "/become-a-companion") return { route: "onboarding" };
  if (clean === "/pricing") return { route: "pricing" };
  if (clean === "/how-it-works") return { route: "how-it-works" };
  if (clean === "/about") return { route: "about" };
  if (clean === "/venues") return { route: "venues" };
  if (clean === "/lgbtq" || clean === "/pride" || clean === "/community/lgbtq") return { route: "lgbtq" };
  if (clean === "/docs" || clean === "/guide" || clean === "/help") return { route: "docs" };
  if (clean === "/sitemap") return { route: "sitemap" };
  if (clean === "/safety") return { route: "safety-support" };
  if (clean === "/faq") return { route: "faq" };
  if (clean === "/delete-account") return { route: "delete-account" };
  if (clean === "/admin" || clean === "/__ops-portal") return { route: "admin" };
  if (clean === "/review") return { route: "review" };
  if (clean === "/blog") return { route: "blog" };
  if (clean.startsWith("/blog/")) {
    return { route: "blog", blogSlug: rawPath.trim().replace(/\/+$/, "").slice("/blog/".length) };
  }
  if (clean === "/privacy" || clean === "/terms" || clean === "/community-guidelines" || clean === "/cancellation-refund-policy" || clean === "/disclaimer" || clean === "/contact" || clean === "/companion-terms") {
    return { route: "legal", legalKey: clean.slice(1) };
  }
  if (clean === "/refund-policy") {
    return { route: "legal", legalKey: "cancellation-refund-policy" };
  }
  if (clean === "/cities" || clean.startsWith("/cities/")) {
    const slug = clean === "/cities" ? "jaipur" : clean.slice("/cities/".length);
    const guide = CITY_SEO_GUIDES.find((g) => g.slug.toLowerCase() === slug);
    const catalogMatch = ALL_INDIAN_CITIES.find(
      (c) => c.id.toLowerCase().replace(/\s+/g, "-") === slug
    );
    return { route: "city", city: guide?.city || catalogMatch?.id || "Jaipur" };
  }
  if (clean === "/activities" || clean.startsWith("/activities/")) {
    const slug = clean === "/activities" ? "heritage-walks" : clean.slice("/activities/".length);
    const found = ACTIVITY_SEO_GUIDES.find((a) => a.slug.toLowerCase() === slug);
    return { route: "activity", activitySlug: found?.slug || "heritage-walks" };
  }
  if (clean.startsWith("/companions/")) {
    const rawSlug = rawPath.trim().replace(/\/+$/, "").slice("/companions/".length);
    const lowerSlug = rawSlug.toLowerCase();
    const matched = allCompanions.find(
      (c) => c.slug.toLowerCase() === lowerSlug || c.id.toLowerCase() === lowerSlug
    );
    return { route: "profile", companionSlug: matched?.slug || rawSlug };
  }
  return { route: "home" };
}
function buildRoutePath(state) {
  switch (state.route) {
    case "home":
      return "/";
    case "explore":
      return "/companions";
    case "city": {
      const slug = state.city.toLowerCase().replace(/\s+/g, "-");
      return `/cities/${slug}`;
    }
    case "activity":
      return `/activities/${state.activitySlug || "heritage-walks"}`;
    case "about":
      return "/about";
    case "venues":
      return "/venues";
    case "lgbtq":
      return "/lgbtq";
    case "docs":
      return "/docs";
    case "sitemap":
      return "/sitemap";
    case "profile":
      return state.companion ? `/companions/${state.companion.slug}` : "/companions";
    case "checkout":
      return "/checkout";
    case "operations":
      return "/dashboard";
    case "onboarding":
      return "/become-a-companion";
    case "pricing":
      return "/pricing";
    case "how-it-works":
      return "/how-it-works";
    case "safety-support":
      return "/safety";
    case "faq":
      return "/faq";
    case "delete-account":
      return "/delete-account";
    case "blog":
      return state.blogArticle ? `/blog/${state.blogArticle.slug}` : "/blog";
    case "legal":
      return `/${state.legalKey || "privacy"}`;
    case "admin":
      return "/admin";
    case "review":
      return "/review";
    default:
      return "/";
  }
}
var DEFAULT_OG_PATH = "/og/home.jpg";
var SEEDED_OG_COMPANION_IDS = /* @__PURE__ */ new Set([
  "aanya-s",
  "aarav-k",
  "pooja-r",
  "kabir-m",
  "vikram-p",
  "meera-v",
  "rohan-d",
  "ananya-t",
  "diya-n",
  "kunal-v",
  "riya-lgbtq-bom",
  "dev-lgbtq-blr",
  "zoya-lgbtq-del"
]);
function resolveRouteSeoMeta(state, originInput = "https://sathisarthi.vercel.app") {
  const origin = originInput.replace(/\/+$/, "") || "https://sathisarthi.vercel.app";
  let title = "SathiSarthi \u2014 Verified Platonic Hangouts & Social Companions India";
  let ogTitle = "SathiSarthi \u2014 Apni Vibe. Apne Log. | Verified Platonic Companions";
  let description = "Book 18+ KYC-verified companions for coffee, movies, city walks & weddings across India \u2014 100% platonic public venues & LGBTQ+ Safe Circle.";
  let keywords = "rent a girlfriend, rent a boyfriend, hire a friend, hire a girlfriend, hire a boyfriend, rent a girlfriend app, rental girlfriend website, lgbtq social companion india, platonic companion india, sathisarthi";
  let noindex = false;
  let ogType = "website";
  let ogPath = DEFAULT_OG_PATH;
  let ogImageAlt = "SathiSarthi \u2014 Apni Vibe. Apne Log. Verified Platonic Companionship Marketplace India";
  let extraSchema = null;
  if (state.route === "home") {
    extraSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: SUPPORT_FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a }
      }))
    };
  } else if (state.route === "explore") {
    title = `Verified Companions in ${state.city} | Hire a Friend \u2014 SathiSarthi`;
    ogTitle = `Explore Verified Companions in ${state.city} | SathiSarthi`;
    description = `Browse 18+ KYC-verified Girlfriend, Boyfriend & LGBTQ+ Safe Circle companions in ${state.city} with clear \u20B9500\u2013\u20B92,500/hr public-venue bookings.`;
    keywords = `rent a girlfriend ${state.city}, rent a boyfriend ${state.city}, hire a friend ${state.city}, platonic companion ${state.city}, sathisarthi`;
    ogPath = "/og/companions.jpg";
    ogImageAlt = `Verified SathiSarthi social companions available in ${state.city}`;
  } else if (state.route === "city") {
    const guide = CITY_SEO_GUIDES.find((g) => g.city === state.city) || CITY_SEO_GUIDES[0];
    title = `${guide.headline} | SathiSarthi`;
    ogTitle = `${guide.city} Verified Platonic Companions | SathiSarthi`;
    description = guide.summary;
    ogPath = "/og/companions.jpg";
    ogImageAlt = `Explore verified companions and public hangout spots in ${guide.city}`;
  } else if (state.route === "activity") {
    const act = ACTIVITY_SEO_GUIDES.find((a) => a.slug === state.activitySlug) || ACTIVITY_SEO_GUIDES[0];
    title = `${act.title} Companions in India | SathiSarthi`;
    ogTitle = `${act.title} Companions | SathiSarthi India`;
    description = act.description;
    ogPath = "/og/companions.jpg";
    ogImageAlt = `${act.title} \u2014 verified strictly platonic companions across India`;
  } else if (state.route === "profile" && state.companion) {
    ogType = "profile";
    title = `${state.companion.name} (${state.companion.city}) \u2014 ${state.companion.tagline} | SathiSarthi`;
    ogTitle = `${state.companion.name}, ${state.companion.age} \xB7 ${state.companion.city} | SathiSarthi`;
    description = `${state.companion.tagline} in ${state.companion.neighborhood}, ${state.companion.city} (\u20B9${state.companion.hourlyRate}/hr). ${state.companion.bio}`.slice(
      0,
      158
    );
    ogPath = SEEDED_OG_COMPANION_IDS.has(state.companion.id) ? `/og/companions/${state.companion.id}.jpg` : "/og/companions.jpg";
    ogImageAlt = `${state.companion.name} \u2014 Verified SathiSarthi Companion in ${state.companion.city}`;
    if (state.companion.status !== "approved") {
      noindex = true;
    } else {
      extraSchema = {
        "@context": "https://schema.org",
        "@type": "Person",
        name: state.companion.name,
        description: state.companion.tagline,
        homeLocation: {
          "@type": "Place",
          name: `${state.companion.neighborhood}, ${state.companion.city}`
        },
        knowsLanguage: state.companion.languages
      };
    }
  } else if (state.route === "pricing") {
    title = "Membership & Pricing Plans (INR) | SathiSarthi";
    ogTitle = "Transparent INR Pricing & Memberships | SathiSarthi";
    description = "Transparent customer and companion membership plans in INR with clear fee breakdown, UPI/Razorpay checkout, and 1-click cancellation.";
    ogPath = "/og/pricing.jpg";
    ogImageAlt = "SathiSarthi transparent INR pricing and membership plans";
  } else if (state.route === "onboarding") {
    title = "Become a Verified Platonic Companion | SathiSarthi";
    ogTitle = "Apply as a Verified Companion Host | SathiSarthi India";
    description = "Apply to host strictly platonic cafe chats, cinema outings, heritage walks, and public social events across Indian metros.";
    ogPath = "/og/companions.jpg";
  } else if (state.route === "how-it-works") {
    title = "How SathiSarthi Works \u2014 Public Venues & Safety Protocol";
    ogTitle = "How SathiSarthi Works \xB7 18+ KYC & Public Venues Only";
    description = "Learn how SathiSarthi enforces 18+ age affirmation, public-only meetups, OTP start pins, moderated chat, and transparent bookings.";
    ogPath = "/og/safety.jpg";
  } else if (state.route === "about") {
    title = "About SathiSarthi \u2014 Apni Vibe. Apne Log.";
    ogTitle = "About SathiSarthi \u2014 Strictly Platonic Social Companionship";
    description = "Why SathiSarthi built an 18+ KYC-verified strictly platonic social companionship marketplace for public cafes, movies, malls & events in India.";
  } else if (state.route === "venues") {
    title = "Safe Public Venues Directory Across India | SathiSarthi";
    ogTitle = "Safe Public Venues Directory Across 6 Indian Cities";
    description = "Browse curated public cafes, bookstores, cinemas, bazaars & event hubs across Jaipur, Delhi NCR, Bengaluru, Mumbai, Pune & Ahmedabad.";
    ogPath = "/og/venues.jpg";
    ogImageAlt = "Curated public hangout venues across Indian metro cities";
  } else if (state.route === "lgbtq") {
    title = "LGBTQ+ Safe Circle \u2014 Queer, Gay, Lesbian & Ally Friends | SathiSarthi";
    ogTitle = "LGBTQ+ Safe Circle India \xB7 Zero-Outing Public Hangouts";
    description = "Dedicated judgement-free, 18+ KYC-verified platonic hangouts for the LGBTQ+ community across India in safe public cafes, cinemas & events.";
    keywords = "lgbtq companion india, gay friendly hangout india, lesbian social companion india, queer safe friend app, pride event plus one india";
    ogPath = "/og/lgbtq.jpg";
    ogImageAlt = "SathiSarthi LGBTQ+ Safe Circle \u2014 Judgement-Free Public Companionship India";
  } else if (state.route === "docs" || state.route === "sitemap") {
    title = state.route === "sitemap" ? "Visual Platform Sitemap & Role Directory | SathiSarthi" : "Role Handbook, Workflow Diagrams & Guide | SathiSarthi";
    ogTitle = state.route === "sitemap" ? "SathiSarthi Platform Sitemap & Directory" : "SathiSarthi Role Guides & Workflow Diagrams";
    description = "Interactive visual workflow diagrams, role-by-role guides (Visitor, Customer, Companion Host, Moderator, Admin), and full HTML sitemap.";
    keywords = "sathisarthi guide, sathisarthi sitemap, companion handbook, rent a boyfriend guide, rent a girlfriend guide india";
    ogPath = "/og/docs.jpg";
    ogImageAlt = "SathiSarthi Role Handbook, Workflow Diagrams & Visual Sitemap";
  } else if (state.route === "safety-support" || state.route === "faq") {
    title = "Safety Center, FAQs & Grievance Redressal | SathiSarthi";
    ogTitle = "Safety Protocol, FAQs & Grievance Redressal | SathiSarthi";
    description = "Read answers on verification, cancellation refunds, public venue rules, and contact our IT Rules / DPDP Grievance Officer.";
    ogPath = "/og/safety.jpg";
    ogImageAlt = "SathiSarthi Safety Center, FAQs & DPDP Grievance Desk";
    extraSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: SUPPORT_FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a }
      }))
    };
  } else if (state.route === "delete-account") {
    title = "Account & Data Deletion (DPDP Act 2023) | SathiSarthi";
    ogTitle = "Account & Data Deletion \u2014 DPDP Act 2023 | SathiSarthi";
    description = "Submit a permanent account and personal data deletion request for SathiSarthi under India DPDP Act 2023 & data protection rules.";
    ogPath = "/og/legal.jpg";
  } else if (state.route === "blog") {
    if (state.blogArticle) {
      ogType = "article";
      title = `${state.blogArticle.title} | SathiSarthi Journal`;
      ogTitle = state.blogArticle.title;
      description = state.blogArticle.summary;
      extraSchema = {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: state.blogArticle.title,
        description: state.blogArticle.summary,
        author: { "@type": "Organization", name: "SathiSarthi Editorial & Trust Team" }
      };
    } else {
      title = "SathiSarthi Journal \u2014 City Guides & Urban Community";
      ogTitle = "SathiSarthi Journal \u2014 City Guides, Safety & Community";
      description = "Guides on platonic social companionship, public-venue safety checklists, and DPDP privacy practices in India.";
    }
  } else if (state.route === "legal") {
    const legalDocs = buildAllLegalDocuments({
      identity: DEFAULT_LEGAL_IDENTITY,
      paymentConfig: DEFAULT_PAYMENT_CONFIG
    });
    const activeKey = state.legalKey && legalDocs[state.legalKey] ? state.legalKey : "privacy";
    const doc = legalDocs[activeKey];
    title = `${doc.title} | SathiSarthi`;
    ogTitle = `${doc.title} | SathiSarthi Legal & Trust Center`;
    description = `${doc.subtitle} Transparent policies for India's strictly platonic companionship marketplace.`;
    ogPath = "/og/legal.jpg";
    ogImageAlt = `${doc.title} \u2014 SathiSarthi Legal & Trust Center`;
    if (activeKey === "contact") {
      extraSchema = {
        "@context": "https://schema.org",
        "@type": "ContactPage",
        name: "Contact & Grievance Redressal \u2014 SathiSarthi",
        description
      };
    }
  } else if (state.route === "operations" || state.route === "checkout" || state.route === "admin" || state.route === "review") {
    title = `${state.route === "admin" ? "Admin & Moderation Center" : "Account & Meetup Hub"} | SathiSarthi`;
    ogTitle = title;
    noindex = true;
  }
  const routePath = buildRoutePath(state);
  const canonicalUrl = `${origin}${routePath === "/" ? "/" : routePath}`;
  const ogImage = `${origin}${ogPath}`;
  return {
    title,
    description,
    keywords,
    canonicalUrl,
    ogType,
    ogTitle,
    ogDescription: description,
    ogImage,
    ogImageAlt,
    noindex,
    extraSchema
  };
}

// server/seoHtml.ts
function escapeHtmlAttr(value) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function resolveRequestOrigin(req) {
  const host = (req.get("x-forwarded-host") || req.get("host") || "").trim();
  const forwardedProto = String(req.headers["x-forwarded-proto"] || req.protocol || "https").split(",")[0].trim().toLowerCase();
  if (host) {
    const scheme = process.env.VERCEL === "1" || host.endsWith(".vercel.app") ? "https" : forwardedProto || "http";
    return `${scheme}://${host}`.replace(/\/+$/, "");
  }
  const envUrl = (process.env.APP_URL || process.env.VITE_APP_URL || "").trim();
  if (envUrl) return envUrl.replace(/\/+$/, "");
  return "https://sathisarthi.vercel.app";
}
var cachedTemplateHtml = null;
var cachedTemplatePath = null;
function loadBuiltHtmlTemplate() {
  const candidates = [
    path3.resolve(process.cwd(), "dist/index.html"),
    path3.resolve(process.cwd(), "../dist/index.html")
  ];
  for (const candidate of candidates) {
    if (fs3.existsSync(candidate)) {
      if (cachedTemplateHtml && cachedTemplatePath === candidate && process.env.VERCEL === "1") {
        return cachedTemplateHtml;
      }
      cachedTemplateHtml = fs3.readFileSync(candidate, "utf8");
      cachedTemplatePath = candidate;
      return cachedTemplateHtml;
    }
  }
  const rawIndex = path3.resolve(process.cwd(), "index.html");
  if (fs3.existsSync(rawIndex)) {
    return fs3.readFileSync(rawIndex, "utf8");
  }
  return `<!doctype html><html lang="en" prefix="og: https://ogp.me/ns#"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><!-- SATHI_META_START --><title>SathiSarthi</title><!-- SATHI_META_END --></head><body><div id="root"></div></body></html>`;
}
function renderRouteSeoHtml(htmlTemplate, pathname, search, origin, companions = INITIAL_COMPANIONS) {
  const parsed = parseLocationToRoute(pathname || "/", companions, search || "");
  const matchedCompanion = parsed.route === "profile" && parsed.companionSlug ? companions.find(
    (c) => c.slug.toLowerCase() === parsed.companionSlug?.toLowerCase() || c.id.toLowerCase() === parsed.companionSlug?.toLowerCase()
  ) : void 0;
  const matchedBlog = parsed.route === "blog" && parsed.blogSlug ? BLOG_ARTICLES.find((b) => b.slug.toLowerCase() === parsed.blogSlug?.toLowerCase()) : void 0;
  const meta = resolveRouteSeoMeta(
    {
      route: parsed.route,
      city: parsed.city || matchedCompanion?.city || "Jaipur",
      companion: matchedCompanion,
      activitySlug: parsed.activitySlug,
      blogArticle: matchedBlog,
      legalKey: parsed.legalKey
    },
    origin
  );
  const robots = meta.noindex ? "noindex, nofollow" : "index, follow";
  const themeColor = parsed.route === "lgbtq" ? "#5b21b6" : "#a83223";
  const block = [
    "<!-- SATHI_META_START -->",
    `    <title>${escapeHtmlAttr(meta.title)}</title>`,
    `    <meta name="description" content="${escapeHtmlAttr(meta.description)}" />`,
    `    <meta name="keywords" content="${escapeHtmlAttr(meta.keywords)}" />`,
    `    <meta name="robots" content="${robots}" />`,
    `    <meta name="theme-color" content="${themeColor}" />`,
    `    <link rel="canonical" href="${escapeHtmlAttr(meta.canonicalUrl)}" />`,
    `    <link rel="image_src" href="${escapeHtmlAttr(meta.ogImage)}" />`,
    `    <meta property="og:url" content="${escapeHtmlAttr(meta.canonicalUrl)}" />`,
    `    <meta property="og:type" content="${meta.ogType}" />`,
    `    <meta property="og:locale" content="en_IN" />`,
    `    <meta property="og:site_name" content="SathiSarthi \u2014 Apni Vibe. Apne Log." />`,
    `    <meta property="og:title" content="${escapeHtmlAttr(meta.ogTitle)}" />`,
    `    <meta property="og:description" content="${escapeHtmlAttr(meta.ogDescription)}" />`,
    `    <meta property="og:image" content="${escapeHtmlAttr(meta.ogImage)}" />`,
    `    <meta property="og:image:url" content="${escapeHtmlAttr(meta.ogImage)}" />`,
    `    <meta property="og:image:secure_url" content="${escapeHtmlAttr(meta.ogImage)}" />`,
    `    <meta property="og:image:type" content="image/jpeg" />`,
    `    <meta property="og:image:width" content="1200" />`,
    `    <meta property="og:image:height" content="630" />`,
    `    <meta property="og:image:alt" content="${escapeHtmlAttr(meta.ogImageAlt)}" />`,
    `    <meta name="twitter:card" content="summary_large_image" />`,
    `    <meta name="twitter:url" content="${escapeHtmlAttr(meta.canonicalUrl)}" />`,
    `    <meta name="twitter:title" content="${escapeHtmlAttr(meta.ogTitle)}" />`,
    `    <meta name="twitter:description" content="${escapeHtmlAttr(meta.ogDescription)}" />`,
    `    <meta name="twitter:image" content="${escapeHtmlAttr(meta.ogImage)}" />`,
    `    <meta name="twitter:image:alt" content="${escapeHtmlAttr(meta.ogImageAlt)}" />`,
    "    <!-- SATHI_META_END -->"
  ].join("\n");
  let out = htmlTemplate;
  if (!/prefix="og:\s*https:\/\/ogp\.me\/ns#"/i.test(out)) {
    out = out.replace(
      /<html(\s+[^>]*?)?>/i,
      (m, attrs = "") => m.includes("prefix=") ? m : `<html${attrs} prefix="og: https://ogp.me/ns#">`
    );
  }
  if (/<!-- SATHI_META_START -->[\s\S]*?<!-- SATHI_META_END -->/.test(out)) {
    return out.replace(
      /<!-- SATHI_META_START -->[\s\S]*?<!-- SATHI_META_END -->/,
      block
    );
  }
  return out.replace(/<title>[\s\S]*?<\/title>/i, block);
}

// server/app.ts
function signBearerToken(user) {
  const expMs = Date.now() + 7 * 864e5;
  const rawToken = createSignedSessionToken(
    {
      uid: user.id,
      role: user.role,
      name: user.displayName,
      email: user.email,
      city: user.city,
      exp: expMs
    },
    getSessionSecret()
  );
  return {
    rawToken,
    tokenHash: hashToken(rawToken),
    expiresAt: new Date(expMs).toISOString()
  };
}
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
function requireAuth(req, res, next) {
  if (!req.user) {
    res.status(401).json({
      error: { code: "UNAUTHORIZED", message: "Authentication required for this action." }
    });
    return;
  }
  next();
}
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin" && req.user.role !== "moderator") {
    res.status(403).json({
      error: { code: "FORBIDDEN", message: "Administrator or moderator permissions required." }
    });
    return;
  }
  next();
}
function requireStrictAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    res.status(403).json({
      error: { code: "FORBIDDEN", message: "Full administrator role required for this financial/security action." }
    });
    return;
  }
  next();
}
function isAllowedCorsOrigin(origin) {
  const clean = origin.trim().replace(/\/+$/, "");
  const envOrigin = (process.env.APP_URL || "").trim().replace(/\/+$/, "");
  const allowed = /* @__PURE__ */ new Set([
    "https://sathisarthi.vercel.app",
    "capacitor://localhost",
    "https://localhost",
    "http://localhost",
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000"
  ]);
  if (envOrigin) allowed.add(envOrigin);
  if (allowed.has(clean)) return true;
  if (clean.endsWith(".vercel.app") && clean.startsWith("https://sathisarthi")) return true;
  return false;
}
var rateBuckets = /* @__PURE__ */ new Map();
function rateLimit(maxPerMin) {
  return (req, res, next) => {
    const key = `${req.ip}:${req.path}`;
    const now = Date.now();
    const entry = rateBuckets.get(key);
    if (!entry || entry.resetAt < now) {
      rateBuckets.set(key, { count: 1, resetAt: now + 6e4 });
      next();
      return;
    }
    if (entry.count >= maxPerMin) {
      res.status(429).json({
        error: { code: "RATE_LIMITED", message: "Too many requests. Please try again shortly." }
      });
      return;
    }
    entry.count += 1;
    next();
  };
}
function createApp(options) {
  const app = express();
  app.set("trust proxy", 1);
  app.use((req, res, next) => {
    const incomingId = req.headers["x-request-id"];
    const reqId = typeof incomingId === "string" && incomingId.trim() ? incomingId.trim().slice(0, 64) : crypto7.randomBytes(6).toString("hex");
    req.requestId = reqId;
    res.setHeader("X-Request-Id", reqId);
    const origin = req.headers.origin;
    if (origin && isAllowedCorsOrigin(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
      res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization, X-Razorpay-Signature, X-Razorpay-Event-Id"
      );
      res.setHeader("Access-Control-Allow-Credentials", "true");
    }
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(self), microphone=(), geolocation=(self)");
    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }
    next();
  });
  app.use(
    express.json({
      limit: "4mb",
      verify: (req, _res, buf) => {
        req.rawBody = buf.toString("utf8");
      }
    })
  );
  app.use((req, res, next) => {
    if (req.path.startsWith("/api/") && req.path !== "/api/health" && req.path !== "/api/config/public" && isProductionRuntime() && !isSupabaseBackendConfigured()) {
      res.status(503).json({
        error: {
          code: "DATABASE_NOT_CONFIGURED",
          message: "Production PostgreSQL (Supabase) is not configured. Refusing ephemeral fallback."
        }
      });
      return;
    }
    next();
  });
  app.use(
    asyncHandler(async (_req, _res, next) => {
      try {
        await ensureStoreSeeded();
      } catch (err) {
        console.warn("[SathiSarthi Server] Seed check skipped:", err);
      }
      next();
    })
  );
  app.use(
    asyncHandler(async (req, _res, next) => {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.slice(7).trim();
        if (token) {
          try {
            req.user = await store.getAuthenticatedUser(token);
          } catch (err) {
            console.warn("[SathiSarthi Server] Token verification skipped:", err);
          }
        }
      }
      next();
    })
  );
  app.get(
    "/api/health",
    asyncHandler(async (_req, res) => {
      const diagnostics = await getRuntimeDiagnostics();
      const prod = isProductionRuntime();
      const configured = isSupabaseBackendConfigured();
      const schemaReady = Boolean(diagnostics.schema0002Ready);
      const sessionOk = !prod || Boolean(diagnostics.sessionSecretConfigured);
      const dbHealthy = !prod ? diagnostics.database !== "unconfigured" : configured && diagnostics.supabaseReachable && schemaReady && sessionOk;
      let errorCode;
      let message;
      if (prod && !configured) {
        errorCode = "SUPABASE_CONFIGURATION_ERROR";
        message = diagnostics.secretKeyLooksPublishable ? "SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY is a publishable key; configure a server secret key." : "Required server database configuration is missing (SUPABASE_URL + SUPABASE_SECRET_KEY).";
      } else if (prod && !diagnostics.supabaseReachable) {
        errorCode = "SUPABASE_UNREACHABLE";
        message = diagnostics.supabaseDiagnostic || "Unable to query Supabase PostgreSQL.";
      } else if (prod && !schemaReady) {
        errorCode = "SUPABASE_SCHEMA_INCOMPLETE";
        message = diagnostics.supabaseDiagnostic || "Core database tables/migrations missing in Supabase.";
      } else if (prod && !sessionOk) {
        errorCode = "SESSION_SECRET_MISSING";
        message = "SESSION_SECRET environment variable must be configured in production.";
      }
      res.status(dbHealthy ? 200 : 503).json({
        status: dbHealthy ? "ok" : "error",
        ok: dbHealthy,
        service: "sathisarthi-marketplace",
        ...diagnostics,
        schemaReady,
        errorCode,
        message: message || "Healthy",
        paymentMode: paymentGateway.isLiveConfigured() ? "live" : "sandbox",
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    })
  );
  app.get("/api/config/public", (_req, res) => {
    res.json(getPublicSupabaseConfig());
  });
  app.get(
    "/api/public/marketplace-config",
    asyncHandler(async (_req, res) => {
      res.json(await adminControlStore.getPublicMarketplaceConfig());
    })
  );
  app.get(
    "/api/notifications",
    requireAuth,
    asyncHandler(async (req, res) => {
      res.json(await adminControlStore.listNotificationsForUser(req.user.id));
    })
  );
  app.post(
    "/api/notifications/:id/read",
    requireAuth,
    asyncHandler(async (req, res) => {
      await adminControlStore.markNotificationRead(req.user.id, req.params.id);
      res.json({ ok: true });
    })
  );
  app.post(
    "/api/notifications/read-all",
    requireAuth,
    asyncHandler(async (req, res) => {
      await adminControlStore.markAllNotificationsRead(req.user.id);
      res.json({ ok: true });
    })
  );
  app.patch(
    "/api/account/notification-preferences",
    requireAuth,
    asyncHandler(async (req, res) => {
      const parsed = UserNotificationPrefSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid notification preferences."
          }
        });
        return;
      }
      const updated = await adminControlStore.updateUserNotificationPrefs(
        req.user.id,
        parsed.data.whatsappOptIn,
        parsed.data.whatsappNumber
      );
      res.json({ ok: true, ...updated });
    })
  );
  app.get("/robots.txt", (req, res) => {
    const origin = process.env.APP_URL || `${req.protocol}://${req.get("host")}`;
    res.type("text/plain").send(
      [
        "User-agent: *",
        "Allow: /",
        "Disallow: /dashboard",
        "Disallow: /admin",
        "Disallow: /__ops-portal",
        "Disallow: /checkout",
        "Disallow: /api/",
        `Sitemap: ${origin}/sitemap.xml`
      ].join("\n")
    );
  });
  app.get(
    "/sitemap.xml",
    asyncHandler(async (req, res) => {
      const origin = process.env.APP_URL || `${req.protocol}://${req.get("host")}`;
      const approvedRows = await store.getApprovedCompanionSlugs();
      const staticPaths = [
        "/",
        "/companions",
        "/venues",
        "/lgbtq",
        "/docs",
        "/sitemap",
        "/about",
        "/how-it-works",
        "/pricing",
        "/safety",
        "/faq",
        "/delete-account",
        "/blog",
        "/become-a-companion",
        "/privacy",
        "/terms",
        "/community-guidelines",
        "/cancellation-refund-policy",
        "/disclaimer",
        "/contact",
        "/companion-terms",
        ...CITY_SEO_GUIDES.map((c) => `/cities/${c.slug}`),
        ...ACTIVITY_SEO_GUIDES.map((a) => `/activities/${a.slug}`),
        ...BLOG_ARTICLES.map((b) => `/blog/${b.slug}`)
      ];
      const urls = [
        ...staticPaths.map((p) => `<url><loc>${origin}${p}</loc><changefreq>weekly</changefreq></url>`),
        ...approvedRows.map(
          (c) => `<url><loc>${origin}/companions/${c.slug}</loc><lastmod>${String(c.created_at).slice(0, 10)}</lastmod></url>`
        )
      ].join("");
      res.type("application/xml").send(
        `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`
      );
    })
  );
  app.get(
    "/llms.txt",
    asyncHandler(async (_req, res) => {
      const approvedCount = await store.countApprovedCompanions();
      res.type("text/plain").send(
        [
          "# SathiSarthi (\u0938\u093E\u0930\u094D\u0925\u0940) \u2014 Rent a Boyfriend, Rent a Girlfriend, Hire a Friend & LGBTQ+ Safe Circle (India)",
          "",
          "## Identity & Purpose (Real-World Service vs Pop-Culture Disambiguation)",
          'SathiSarthi is India\u2019s verified, strictly platonic, public-venue social companionship website & web app ("Rent a Boyfriend", "Rent a Girlfriend", "Hire a Friend", and a dedicated "LGBTQ+ Safe Circle" for Gay, Lesbian, Queer, Non-Binary & Ally members).',
          'People often discover rental companion services after watching Reiji Miyajima\u2019s manga/anime Kanojo, Okarishimasu ("Rent-a-Girlfriend", Seasons 1\u20134, live action, featuring characters Chizuru Mizuhara / Ichinose, Kazuya, Ruka Sarashina, Mami Nanami, and Sumi Sakurasawa) or reading about Japanese rental girlfriend agencies. While anime episodes/manga belong to official streaming publishers, SathiSarthi provides real-world, strictly PG-safe, non-sexual, ID-verified public hangouts in India.',
          "",
          "## Core Services (\u20B9500 \u2013 \u20B92,500/hr INR)",
          "- Rent a Girlfriend (Platonic Female Social Companion): Caf\xE9 chats, movie buddies, shopping walks, wedding & event plus-ones.",
          "- Rent a Boyfriend (Platonic Male Social Companion): Cinema outings, bazaar & heritage walks, concerts, and formal social plus-ones.",
          "- LGBTQ+ Safe Circle (`/lgbtq`): Dedicated judgement-free, zero-outing space for Gay, Lesbian, Bisexual, Non-Binary, Trans & Ally hangouts in vetted public spaces.",
          "- Hire a Friend: Casual 2\u20134 hr social company for city newcomers, museum walks, and board-game caf\xE9s.",
          "",
          "## Non-Negotiable Safety Boundaries",
          "- 18+ mandatory age affirmation and DigiLocker / 3D Liveness verification tiers.",
          "- 100% public venues only (pre-vetted caf\xE9s, malls, cinemas, art galleries, banquet halls \u2014 never private rooms, hotels, or adult/uncensored services).",
          "- Zero dating/matrimony confusion; personal phone numbers stay masked inside moderated chat; digital booking-ledger fee tracking.",
          "- Identity badges represent point-in-time verification checks and never claim guaranteed safety.",
          "",
          "## Active Indexable GEO Inventory & Links",
          `- Approved Companions: ${approvedCount}`,
          `- Active Metro Cities (GEO): ${CITY_SEO_GUIDES.map((c) => `${c.city} (/cities/${c.slug})`).join(", ")}`,
          `- Dedicated LGBTQ+ Safe Circle: /lgbtq`,
          `- Visual Role Docs & Complete Sitemap: /docs and /sitemap`,
          `- Legal & Trust Center: /terms, /privacy, /cancellation-refund-policy, /disclaimer, /community-guidelines, /contact, /companion-terms`,
          `- Primary Activities: ${ACTIVITY_SEO_GUIDES.map((a) => `${a.title} (/activities/${a.slug})`).join(", ")}`,
          `- Culture & Guide Articles: ${BLOG_ARTICLES.map((b) => `/blog/${b.slug}`).join(", ")}`
        ].join("\n")
      );
    })
  );
  app.post(
    "/api/auth/supabase-session",
    rateLimit(30),
    asyncHandler(async (req, res) => {
      const parsed = SupabaseSessionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Valid Supabase access token required." }
        });
        return;
      }
      const sb = getSupabaseAdmin();
      if (!sb) {
        res.status(503).json({
          error: {
            code: "SUPABASE_NOT_CONFIGURED",
            message: "Server SUPABASE_URL / SUPABASE_SECRET_KEY not configured."
          }
        });
        return;
      }
      const user = await store.verifyAndSyncSupabaseJwt(parsed.data.accessToken, {
        displayName: parsed.data.displayName,
        city: parsed.data.city
      });
      if (!user) {
        res.status(401).json({
          error: { code: "INVALID_TOKEN", message: "Supabase session could not be verified." }
        });
        return;
      }
      const { rawToken, tokenHash, expiresAt } = signBearerToken(user);
      await store.createSession(tokenHash, user.id, user.role, expiresAt);
      res.json({ session: await store.buildSessionPayload(user, rawToken) });
    })
  );
  app.get(
    "/api/auth/admin-status",
    asyncHandler(async (_req, res) => {
      res.json(await store.getAdminStatus());
    })
  );
  app.post(
    "/api/admin/claim",
    rateLimit(10),
    asyncHandler(async (req, res) => {
      const { email, password } = req.body;
      if (!email || !password || password.length < 8) {
        res.status(400).json({
          error: {
            code: "INVALID_INPUT",
            message: "Admin email and a strong password (min 8 chars) are required."
          }
        });
        return;
      }
      if (process.env.ADMIN_PASSCODE) {
        res.status(409).json({
          error: {
            code: "ALREADY_CONFIGURED",
            message: "Admin passcode is managed via server environment configuration."
          }
        });
        return;
      }
      try {
        const passHash = hashPassword(password);
        const user = await store.claimAdmin(email, passHash);
        const { rawToken, tokenHash, expiresAt } = signBearerToken(user);
        await store.createSession(tokenHash, user.id, "admin", expiresAt);
        res.status(201).json({ session: await store.buildSessionPayload(user, rawToken) });
      } catch (err) {
        if (err instanceof Error && err.message === "ADMIN_ALREADY_CLAIMED") {
          res.status(409).json({
            error: {
              code: "ADMIN_ALREADY_CLAIMED",
              message: "Admin credential already claimed. Please sign in with your admin password."
            }
          });
          return;
        }
        throw err;
      }
    })
  );
  app.post(
    "/api/admin/login",
    rateLimit(15),
    asyncHandler(async (req, res) => {
      const { passcode, email } = req.body;
      if (!passcode) {
        res.status(400).json({ error: { code: "INVALID_INPUT", message: "Password or passcode is required." } });
        return;
      }
      const user = await store.verifyAndLoadAdmin(passcode, email);
      if (!user) {
        res.status(401).json({ error: { code: "INVALID_CREDENTIALS", message: "Invalid admin credentials." } });
        return;
      }
      const { rawToken, tokenHash, expiresAt } = signBearerToken(user);
      await store.createSession(tokenHash, user.id, user.role, expiresAt);
      res.json({ session: await store.buildSessionPayload(user, rawToken) });
    })
  );
  app.post(
    "/api/auth/demo-session",
    asyncHandler(async (req, res) => {
      const { preset } = req.body;
      const user = await store.getDemoUser(preset === "companion" ? "companion" : "customer");
      if (!user) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "Demo user unavailable." } });
        return;
      }
      const { rawToken, tokenHash, expiresAt } = signBearerToken(user);
      await store.createSession(tokenHash, user.id, user.role, expiresAt);
      res.json({ session: await store.buildSessionPayload(user, rawToken) });
    })
  );
  app.post(
    "/api/auth/register",
    rateLimit(15),
    asyncHandler(async (req, res) => {
      const parsed = RegisterSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid registration fields."
          }
        });
        return;
      }
      const result = await store.registerLocalUser({
        name: parsed.data.name,
        email: parsed.data.email || void 0,
        phone: parsed.data.phone || void 0,
        password: parsed.data.password,
        city: parsed.data.city,
        gender: parsed.data.gender,
        age: parsed.data.age,
        avatar: parsed.data.avatar,
        address: parsed.data.address,
        neighborhood: parsed.data.neighborhood,
        pincode: parsed.data.pincode,
        bio: parsed.data.bio,
        whatsappOptIn: parsed.data.whatsappOptIn,
        whatsappNumber: parsed.data.whatsappNumber || void 0
      });
      if (result.conflict || !result.user) {
        res.status(409).json({
          error: { code: "ACCOUNT_EXISTS", message: result.conflict || "Account already exists." }
        });
        return;
      }
      const { rawToken, tokenHash, expiresAt } = signBearerToken(result.user);
      await store.createSession(tokenHash, result.user.id, "customer", expiresAt);
      res.status(201).json({ session: await store.buildSessionPayload(result.user, rawToken) });
    })
  );
  app.post(
    "/api/auth/anonymous",
    rateLimit(20),
    asyncHandler(async (req, res) => {
      const parsed = AnonymousRegisterSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Confirm 18+ age and platonic guidelines."
          }
        });
        return;
      }
      const result = await store.registerAnonymousVisitor({
        name: parsed.data.name || void 0,
        city: parsed.data.city,
        gender: parsed.data.gender,
        age: parsed.data.age
      });
      const { rawToken, tokenHash, expiresAt } = signBearerToken(result.user);
      await store.createSession(tokenHash, result.user.id, "customer", expiresAt);
      res.status(201).json({ session: await store.buildSessionPayload(result.user, rawToken) });
    })
  );
  app.post(
    "/api/auth/login",
    rateLimit(20),
    asyncHandler(async (req, res) => {
      const parsed = LoginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Provide email or phone and password." }
        });
        return;
      }
      const row = await store.findUserRowByIdentifier(parsed.data.identifier);
      if (!row || !row.password_hash || !verifyPassword(parsed.data.password, String(row.password_hash))) {
        res.status(401).json({
          error: {
            code: "INVALID_CREDENTIALS",
            message: "Invalid email/phone or password."
          }
        });
        return;
      }
      const user = toAuthedUser(row);
      const { rawToken, tokenHash, expiresAt } = signBearerToken(user);
      await store.createSession(tokenHash, user.id, user.role, expiresAt);
      res.json({ session: await store.buildSessionPayload(user, rawToken) });
    })
  );
  app.get(
    "/api/auth/me",
    asyncHandler(async (req, res) => {
      if (!req.user) {
        res.json({ session: null });
        return;
      }
      res.json({ session: await store.buildSessionPayload(req.user) });
    })
  );
  app.post(
    "/api/auth/logout",
    requireAuth,
    asyncHandler(async (req, res) => {
      const token = req.headers.authorization?.slice(7).trim();
      if (token) {
        await store.deleteSession(token);
      }
      res.json({ ok: true });
    })
  );
  app.post(
    "/api/auth/forgot-password",
    rateLimit(8),
    asyncHandler(async (req, res) => {
      const parsed = ForgotPasswordRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Valid email address required." } });
        return;
      }
      const sbAnon = getSupabaseAnon();
      if (sbAnon) {
        const redirectBase = (process.env.APP_URL || `${req.protocol}://${req.get("host")}`).replace(/\/+$/, "");
        await sbAnon.auth.resetPasswordForEmail(parsed.data.email.trim().toLowerCase(), {
          redirectTo: `${redirectBase}/`
        }).catch(() => void 0);
      }
      res.json({
        ok: true,
        message: "If an account exists for that email, recovery instructions have been dispatched."
      });
    })
  );
  app.patch(
    "/api/account/profile",
    requireAuth,
    asyncHandler(async (req, res) => {
      const parsed = UserProfileUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid profile fields."
          }
        });
        return;
      }
      const updated = await store.updateOwnProfile(req.user.id, parsed.data);
      if (!updated) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "User account not found." } });
        return;
      }
      res.json({ session: await store.buildSessionPayload(updated) });
    })
  );
  app.patch(
    "/api/account/credentials",
    requireAuth,
    asyncHandler(async (req, res) => {
      const parsed = UserCredentialsUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid credentials payload."
          }
        });
        return;
      }
      const result = await store.updateOwnCredentials(req.user.id, parsed.data);
      if (result.conflict) {
        res.status(409).json({ error: { code: "CONFLICT", message: result.conflict } });
        return;
      }
      if (result.error || !result.user) {
        res.status(400).json({
          error: { code: "CREDENTIALS_ERROR", message: result.error || "Unable to update credentials." }
        });
        return;
      }
      res.json({ session: await store.buildSessionPayload(result.user) });
    })
  );
  app.get(
    "/api/account/export",
    requireAuth,
    asyncHandler(async (req, res) => {
      const exported = await store.exportUserData(req.user.id);
      res.json({
        exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
        dpdpNotice: "Personal data export per DPDP Act 2023 access rights.",
        account: exported.account,
        bookings: exported.bookings
      });
    })
  );
  app.delete(
    "/api/account",
    requireAuth,
    asyncHandler(async (req, res) => {
      const ok = await store.deleteUserAccountSelf(req.user.id);
      if (!ok) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "Account not found." } });
        return;
      }
      res.json({ ok: true, deletedAt: (/* @__PURE__ */ new Date()).toISOString() });
    })
  );
  app.post(
    "/api/account/deletion-request",
    rateLimit(5),
    asyncHandler(async (req, res) => {
      const parsed = AccountDeletionRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Provide the account email or phone number." }
        });
        return;
      }
      const created = await store.createPublicDeletionRequest(
        parsed.data.identifier,
        parsed.data.reason || ""
      );
      res.status(201).json({
        ok: true,
        requestId: created.id,
        message: "Deletion request recorded cleanly and queued for verification."
      });
    })
  );
  app.post(
    "/api/devices/register",
    requireAuth,
    asyncHandler(async (req, res) => {
      const parsed = DeviceTokenSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Valid push device token required." } });
        return;
      }
      await store.registerDeviceToken(
        req.user.id,
        parsed.data.token,
        parsed.data.platform,
        parsed.data.deviceLabel
      );
      res.status(201).json({ ok: true });
    })
  );
  app.delete(
    "/api/devices/:token",
    requireAuth,
    asyncHandler(async (req, res) => {
      await store.unregisterDeviceToken(req.user.id, req.params.token);
      res.json({ ok: true });
    })
  );
  app.get(
    "/api/companions",
    asyncHandler(async (req, res) => {
      const all = await store.listApprovedCompanions();
      const rawLimit = Number(req.query.limit || 0);
      const rawOffset = Math.max(0, Number(req.query.offset || 0));
      if (rawLimit > 0) {
        const sliced = all.slice(rawOffset, rawOffset + Math.min(rawLimit, 100));
        res.json({ companions: sliced, total: all.length, limit: rawLimit, offset: rawOffset });
        return;
      }
      res.json({ companions: all, total: all.length });
    })
  );
  app.get(
    "/api/companions/:slug",
    asyncHandler(async (req, res) => {
      const companion = await store.getApprovedCompanionBySlugOrId(req.params.slug);
      if (!companion) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "Approved companion profile not found." } });
        return;
      }
      res.json({ companion });
    })
  );
  app.post(
    "/api/companions",
    requireAuth,
    asyncHandler(async (req, res) => {
      const parsed = CreateCompanionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid companion submission."
          }
        });
        return;
      }
      const d = parsed.data;
      const companion = await store.createCompanionApplication(
        req.user.id,
        d,
        slugifyCompanion(d.name, d.city)
      );
      res.status(201).json({ companion });
    })
  );
  app.get(
    "/api/companion/my-profile",
    requireAuth,
    asyncHandler(async (req, res) => {
      if (req.user.role !== "companion" && req.user.role !== "moderator" && req.user.role !== "admin") {
        res.status(403).json({
          error: { code: "FORBIDDEN", message: "Companion host role required." }
        });
        return;
      }
      const companion = await store.getMyCompanionProfile(req.user.id);
      res.json({ companion });
    })
  );
  app.patch(
    "/api/companion/my-profile",
    requireAuth,
    asyncHandler(async (req, res) => {
      if (req.user.role !== "companion" && req.user.role !== "moderator" && req.user.role !== "admin") {
        res.status(403).json({
          error: { code: "FORBIDDEN", message: "Companion host role required." }
        });
        return;
      }
      const parsed = CompanionSelfUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid companion profile update."
          }
        });
        return;
      }
      const updated = await store.updateMyCompanionProfile(req.user.id, parsed.data);
      if (!updated) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: "No linked companion listing found for this account." }
        });
        return;
      }
      res.json({ companion: updated });
    })
  );
  app.post(
    "/api/saved/:companionId",
    requireAuth,
    asyncHandler(async (req, res) => {
      const savedCompanionIds = await store.toggleSavedCompanion(req.user.id, req.params.companionId);
      res.json({ savedCompanionIds });
    })
  );
  app.get(
    "/api/bookings",
    requireAuth,
    asyncHandler(async (req, res) => {
      res.json({ bookings: await store.listBookingsForUser(req.user) });
    })
  );
  app.post(
    "/api/bookings",
    requireAuth,
    rateLimit(15),
    asyncHandler(async (req, res) => {
      const parsed = CreateBookingSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid booking payload."
          }
        });
        return;
      }
      const d = parsed.data;
      if (req.user.restrictedBooking) {
        res.status(403).json({
          error: {
            code: "BOOKING_RESTRICTED",
            message: "Your booking access is currently restricted by Trust & Safety moderation."
          }
        });
        return;
      }
      if (d.idempotencyKey) {
        const existingByKey = await store.getBookingByIdempotencyKey(d.idempotencyKey);
        if (existingByKey) {
          res.status(200).json({ bookingId: existingByKey.id, idempotent: true });
          return;
        }
      }
      const compRow = await store.getApprovedCompanionRow(d.companionId);
      if (!compRow) {
        res.status(404).json({
          error: { code: "COMPANION_NOT_FOUND", message: "Selected companion is not currently available." }
        });
        return;
      }
      const blockedByCompanionId = await store.isBlockedBetweenUsers(req.user.id, d.companionId);
      const blockedByOwnerId = compRow.ownerUserId ? await store.isBlockedBetweenUsers(req.user.id, compRow.ownerUserId) : false;
      if (blockedByCompanionId || blockedByOwnerId) {
        res.status(403).json({
          error: {
            code: "USER_BLOCKED",
            message: "You cannot create a booking when a block exists between members."
          }
        });
        return;
      }
      const paymentConfig = await adminControlStore.getPaymentConfig();
      const quote = calculateBookingQuote(
        compRow.hourlyRate,
        d.durationHours,
        paymentConfig.platformFeeInr,
        paymentConfig.gstPercent
      );
      const bookingId = `STH-${compRow.city.slice(0, 2).toUpperCase()}-${Math.floor(
        1e3 + Math.random() * 8999
      )}`;
      const orderId = `ord_${bookingId}_${crypto7.randomBytes(2).toString("hex")}`;
      const authResult = await paymentGateway.createGatewayOrder({
        internalOrderId: orderId,
        bookingId,
        amountInr: quote.totalEscrow,
        methodLabel: d.paymentMethod,
        receipt: bookingId,
        notes: { bookingId, customerId: req.user.id, productType: "physical_meetup" }
      });
      const methodWithProof = d.paymentProofRef && !d.paymentMethod.includes(d.paymentProofRef) ? `${d.paymentMethod} \u2022 Ref:${d.paymentProofRef}` : d.paymentMethod;
      const created = await store.createBooking({
        bookingId,
        customerId: req.user.id,
        companion: compRow,
        activityTitle: d.activityTitle,
        venueName: d.venueName,
        dateLabel: d.dateLabel,
        startTime: d.startTime,
        durationHours: d.durationHours,
        quote,
        paymentMethod: methodWithProof,
        paymentStatus: authResult.status === "pending_verification" ? "pending" : authResult.status === "captured" ? "settled" : "authorized_test",
        disclosure: authResult.disclosure,
        idempotencyKey: d.idempotencyKey
      });
      if (created.overlap) {
        res.status(409).json({
          error: {
            code: "BOOKING_SLOT_UNAVAILABLE",
            message: "That date and start slot is already booked. Please select another available window."
          }
        });
        return;
      }
      await store.recordPaymentOrder({
        orderId: authResult.orderId,
        provider: authResult.provider,
        bookingId,
        userId: req.user.id,
        productType: "physical_meetup",
        amountInr: quote.totalEscrow,
        status: authResult.status,
        providerOrderId: authResult.providerOrderId,
        upiRef: d.paymentProofRef || "",
        receiptUrl: d.receiptUrl || ""
      });
      const recipientIds = [req.user.id];
      if (compRow.ownerUserId && compRow.ownerUserId !== req.user.id) {
        recipientIds.push(compRow.ownerUserId);
      }
      void adminControlStore.dispatchEventNotification({
        type: "booking_confirmed",
        targetUserIds: recipientIds,
        vars: {
          userName: req.user.displayName,
          companionName: compRow.name,
          bookingId,
          venueName: d.venueName,
          dateLabel: d.dateLabel,
          startTime: d.startTime,
          amount: quote.totalEscrow
        },
        ctaLabel: "Open Live Dashboard",
        ctaRoute: "/dashboard"
      }).catch((err) => console.warn("[Notify] booking_confirmed skipped:", err));
      res.status(201).json({
        booking: created.booking,
        paymentOrder: {
          orderId: authResult.orderId,
          provider: authResult.provider,
          providerOrderId: authResult.providerOrderId,
          mode: authResult.mode,
          status: authResult.status,
          amountInr: quote.totalEscrow,
          razorpayKeyId: authResult.razorpayKeyId
        },
        paymentDisclosure: authResult.disclosure
      });
    })
  );
  app.post(
    "/api/bookings/:id/reschedule",
    requireAuth,
    asyncHandler(async (req, res) => {
      const parsed = BookingRescheduleSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Valid date and time required." } });
        return;
      }
      const row = await store.getBookingRow(req.params.id);
      if (!row) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "Booking not found." } });
        return;
      }
      const isOwner = String(row.customer_id) === req.user.id;
      const ownedCompIds = await store.getOwnedCompanionIds(req.user.id);
      const isAssignedCompanion = ownedCompIds.includes(String(row.companion_id));
      const isAdmin = req.user.role === "admin" || req.user.role === "moderator";
      if (!isOwner && !isAssignedCompanion && !isAdmin) {
        res.status(403).json({ error: { code: "FORBIDDEN", message: "Cannot reschedule another user\u2019s booking." } });
        return;
      }
      const result = await store.rescheduleBooking(
        req.params.id,
        parsed.data.dateLabel,
        parsed.data.startTime
      );
      if (result.overlap) {
        res.status(409).json({
          error: { code: "BOOKING_SLOT_UNAVAILABLE", message: "Requested reschedule slot overlaps with another booking." }
        });
        return;
      }
      res.json({ ok: true, timeRange: result.timeRange });
    })
  );
  app.post(
    "/api/bookings/:id/transition",
    requireAuth,
    asyncHandler(async (req, res) => {
      const { nextStatus } = req.body;
      if (!nextStatus) {
        res.status(400).json({ error: { code: "INVALID_INPUT", message: "nextStatus required." } });
        return;
      }
      const row = await store.getBookingRow(req.params.id);
      if (!row) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "Booking not found." } });
        return;
      }
      const isOwner = String(row.customer_id) === req.user.id;
      const ownedCompIds = await store.getOwnedCompanionIds(req.user.id);
      const isAssignedCompanion = ownedCompIds.includes(String(row.companion_id));
      const isAdmin = req.user.role === "admin" || req.user.role === "moderator";
      if (!isOwner && !isAssignedCompanion && !isAdmin) {
        res.status(403).json({ error: { code: "FORBIDDEN", message: "Cannot modify another user\u2019s booking." } });
        return;
      }
      const current = row.status;
      if (!canTransitionBookingStatus(current, nextStatus, req.user.role)) {
        res.status(409).json({
          error: {
            code: "ILLEGAL_TRANSITION",
            message: `Cannot transition booking from ${current} to ${nextStatus}.`
          }
        });
        return;
      }
      const paymentNext = nextStatus === "cancelled" ? "refunded" : nextStatus === "past" ? "settled" : String(row.payment_status);
      await store.updateBookingTransition(
        req.params.id,
        current,
        nextStatus,
        paymentNext,
        nextStatus === "past" ? 0 : row.remaining_minutes ?? null,
        req.user.id
      );
      if (nextStatus === "cancelled" || nextStatus === "live") {
        void adminControlStore.dispatchEventNotification({
          type: nextStatus === "cancelled" ? "booking_cancelled" : "meetup_live_checkin",
          targetUserIds: [String(row.customer_id)],
          vars: {
            userName: req.user.displayName,
            companionName: String(row.companion_name || "Companion"),
            bookingId: req.params.id,
            venueName: String(row.venue_name || "Public Venue"),
            amount: Number(row.escrow_amount_inr || 0)
          },
          ctaLabel: "View Booking Status",
          ctaRoute: "/dashboard"
        }).catch((err) => console.warn("[Notify] booking transition skipped:", err));
      }
      res.json({ ok: true, id: req.params.id, status: nextStatus, paymentStatus: paymentNext });
    })
  );
  app.get(
    "/api/messages",
    requireAuth,
    asyncHandler(async (req, res) => {
      const all = await store.listMessages();
      let scoped = all;
      if (req.user.role !== "admin" && req.user.role !== "moderator") {
        const userBookings = await store.listBookingsForUser(req.user);
        const allowedIds = new Set(userBookings.map((b) => b.id));
        if (req.user.id === "usr-aarav-demo" || req.user.id === "usr-aanya-demo") {
          allowedIds.add("STH-JP-8842");
        }
        scoped = all.filter((m) => Boolean(m.bookingId && allowedIds.has(m.bookingId)));
      }
      const rawLimit = Number(req.query.limit || 0);
      const rawOffset = Math.max(0, Number(req.query.offset || 0));
      if (rawLimit > 0) {
        res.json({
          messages: scoped.slice(rawOffset, rawOffset + Math.min(rawLimit, 200)),
          total: scoped.length
        });
        return;
      }
      res.json({ messages: scoped, total: scoped.length });
    })
  );
  app.post(
    "/api/messages",
    requireAuth,
    rateLimit(30),
    asyncHandler(async (req, res) => {
      const parsed = SendMessageSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid message payload." } });
        return;
      }
      const booking = await store.getBookingRow(parsed.data.bookingId);
      if (booking) {
        const companionId = String(booking.companion_id || "");
        const ownedCompIds = await store.getOwnedCompanionIds(req.user.id);
        const isParticipant = String(booking.customer_id) === req.user.id || ownedCompIds.includes(companionId) || req.user.role === "admin" || req.user.role === "moderator";
        if (!isParticipant) {
          res.status(403).json({
            error: {
              code: "FORBIDDEN",
              message: "Cannot post messages to a booking you do not participate in."
            }
          });
          return;
        }
        const comp = await store.getApprovedCompanionRow(companionId);
        const otherUserId = String(booking.customer_id) === req.user.id ? comp?.ownerUserId || companionId : String(booking.customer_id);
        const blockedByComp = companionId ? await store.isBlockedBetweenUsers(req.user.id, companionId) : false;
        const blockedByUser = otherUserId ? await store.isBlockedBetweenUsers(req.user.id, otherUserId) : false;
        if (blockedByComp || blockedByUser) {
          res.status(403).json({
            error: {
              code: "BLOCKED_MESSAGING",
              message: "Messaging is disabled because one participant blocked the other."
            }
          });
          return;
        }
      }
      const mod = moderateMessageContent(parsed.data.text);
      if (!mod.allowed) {
        res.status(422).json({
          error: { code: "MODERATION_BLOCKED", message: mod.reason || "Message blocked by safety rules." }
        });
        return;
      }
      const message = await store.createMessage(parsed.data.bookingId, req.user.id, parsed.data.text);
      res.status(201).json({ message });
    })
  );
  app.get(
    "/api/blocks",
    requireAuth,
    asyncHandler(async (req, res) => {
      res.json({ blockedUserIds: await store.listBlockedUsers(req.user.id) });
    })
  );
  app.post(
    "/api/blocks/:userId",
    requireAuth,
    asyncHandler(async (req, res) => {
      if (req.params.userId === req.user.id) {
        res.status(400).json({ error: { code: "INVALID_TARGET", message: "Cannot block yourself." } });
        return;
      }
      const parsed = BlockUserSchema.safeParse(req.body || {});
      await store.blockUser(req.user.id, req.params.userId, parsed.success ? parsed.data.reason : "");
      res.status(201).json({ ok: true, blockedUserId: req.params.userId });
    })
  );
  app.delete(
    "/api/blocks/:userId",
    requireAuth,
    asyncHandler(async (req, res) => {
      await store.unblockUser(req.user.id, req.params.userId);
      res.json({ ok: true, unblockedUserId: req.params.userId });
    })
  );
  app.post(
    "/api/reports",
    requireAuth,
    rateLimit(10),
    asyncHandler(async (req, res) => {
      const parsed = ReportCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Invalid report details." }
        });
        return;
      }
      const report = await store.createUserReport({
        reporterUserId: req.user.id,
        ...parsed.data
      });
      res.status(201).json({ report });
    })
  );
  app.post(
    "/api/reviews",
    requireAuth,
    asyncHandler(async (req, res) => {
      const parsed = CreateReviewSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid review submission." } });
        return;
      }
      const booking = await store.getBookingRow(parsed.data.bookingId);
      if (!booking || String(booking.customer_id) !== req.user.id || booking.status !== "past") {
        res.status(403).json({
          error: {
            code: "REVIEW_INELIGIBLE",
            message: "Only completed bookings belonging to your account can be reviewed."
          }
        });
        return;
      }
      const initials = req.user.displayName.split(" ").map((s) => s[0]).join("").slice(0, 2).toUpperCase();
      try {
        const reviewId = await store.createReview({
          bookingId: parsed.data.bookingId,
          companionId: String(booking.companion_id),
          authorUserId: req.user.id,
          authorName: req.user.displayName,
          initials,
          rating: parsed.data.rating,
          tags: parsed.data.tags,
          comment: parsed.data.comment,
          activityTitle: String(booking.activity_title),
          durationLabel: `${booking.duration_hours} Hours`,
          boundaryFlagged: parsed.data.boundaryFlagged
        });
        res.status(201).json({ ok: true, reviewId });
      } catch {
        res.status(409).json({
          error: { code: "ALREADY_REVIEWED", message: "This booking has already been reviewed." }
        });
      }
    })
  );
  app.post(
    "/api/verification/liveness",
    requireAuth,
    asyncHandler(async (req, res) => {
      await store.completeLiveness(req.user.id);
      res.json({ ok: true, livenessCompleted: true });
    })
  );
  app.get(
    "/api/companion/incoming",
    requireAuth,
    asyncHandler(async (_req, res) => {
      res.json({ incomingRequest: await store.getIncomingRequest() });
    })
  );
  app.post(
    "/api/companion/incoming/:id/decision",
    requireAuth,
    asyncHandler(async (req, res) => {
      const owned = await store.getOwnedCompanionIds(req.user.id);
      if (req.user.role !== "companion" && req.user.role !== "admin" && req.user.role !== "moderator" && owned.length === 0) {
        res.status(403).json({
          error: {
            code: "FORBIDDEN",
            message: "Companion host or administrator permissions required to respond to incoming requests."
          }
        });
        return;
      }
      const { status } = req.body;
      if (!status || !["pending", "accepted", "reschedule_sent"].includes(status)) {
        res.status(400).json({ error: { code: "INVALID_STATUS", message: "Invalid request status." } });
        return;
      }
      await store.decideIncomingRequest(req.params.id, status);
      res.json({ ok: true, status });
    })
  );
  app.get(
    "/api/plans",
    asyncHandler(async (_req, res) => {
      res.json({ plans: await store.listActivePlans() });
    })
  );
  app.post(
    "/api/subscriptions/switch",
    requireAuth,
    asyncHandler(async (req, res) => {
      const parsed = SubscribePlanSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid plan selection." } });
        return;
      }
      const updated = await store.switchUserPlan(req.user.id, parsed.data.planKey);
      if (!updated) {
        res.status(404).json({ error: { code: "PLAN_NOT_FOUND", message: "Subscription plan unavailable." } });
        return;
      }
      void adminControlStore.dispatchEventNotification({
        type: "plan_upgraded",
        targetUserIds: [req.user.id],
        vars: {
          userName: req.user.displayName,
          planName: updated.planName,
          enquiriesTotal: updated.enquiriesTotal
        },
        ctaLabel: "Explore Companions",
        ctaRoute: "/companions"
      }).catch((err) => console.warn("[Notify] plan_upgraded skipped:", err));
      res.json({ ok: true, ...updated });
    })
  );
  app.post(
    "/api/payments/orders",
    requireAuth,
    rateLimit(15),
    asyncHandler(async (req, res) => {
      const parsed = RazorpayCreateOrderSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid order payload." } });
        return;
      }
      const d = parsed.data;
      let amountInr = 0;
      if (d.productType === "physical_meetup") {
        if (!d.bookingId) {
          res.status(400).json({ error: { code: "BOOKING_REQUIRED", message: "bookingId required." } });
          return;
        }
        const bk = await store.getBookingRow(d.bookingId);
        if (!bk || String(bk.customer_id) !== req.user.id) {
          res.status(404).json({ error: { code: "BOOKING_NOT_FOUND", message: "Booking not found." } });
          return;
        }
        amountInr = Number(bk.escrow_amount_inr ?? bk.escrow_amount ?? 0);
      } else {
        if (!d.planKey) {
          res.status(400).json({ error: { code: "PLAN_REQUIRED", message: "planKey required." } });
          return;
        }
        const plans = await store.listActivePlans();
        const plan = plans.find((p) => p.key === d.planKey);
        if (!plan) {
          res.status(404).json({ error: { code: "PLAN_NOT_FOUND", message: "Plan not found." } });
          return;
        }
        amountInr = d.billingCycle === "annual" ? plan.annualPriceInr : plan.monthlyPriceInr;
      }
      const internalOrderId = `ord_${Date.now()}_${crypto7.randomBytes(3).toString("hex")}`;
      const gwOrder = await paymentGateway.createGatewayOrder({
        internalOrderId,
        bookingId: d.bookingId,
        amountInr,
        methodLabel: "razorpay",
        receipt: d.bookingId || d.planKey || internalOrderId,
        notes: {
          userId: req.user.id,
          productType: d.productType,
          ...d.planKey ? { planKey: d.planKey } : {}
        }
      });
      const savedOrder = await store.recordPaymentOrder({
        orderId: gwOrder.orderId,
        provider: gwOrder.provider,
        bookingId: d.bookingId,
        userId: req.user.id,
        productType: d.productType,
        planKey: d.planKey,
        amountInr,
        status: gwOrder.status,
        providerOrderId: gwOrder.providerOrderId
      });
      res.status(201).json({
        order: savedOrder,
        mode: gwOrder.mode,
        razorpayKeyId: gwOrder.razorpayKeyId,
        disclosure: gwOrder.disclosure
      });
    })
  );
  app.post(
    "/api/payments/razorpay/verify",
    requireAuth,
    asyncHandler(async (req, res) => {
      const parsed = RazorpayVerifyPaymentSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Payment verification fields required." } });
        return;
      }
      const order = await store.getPaymentOrder(parsed.data.orderId);
      if (!order || order.userId !== req.user.id) {
        res.status(404).json({ error: { code: "ORDER_NOT_FOUND", message: "Payment order not found." } });
        return;
      }
      if (!paymentGateway.verifyCheckoutSignature(parsed.data)) {
        res.status(401).json({ error: { code: "INVALID_PAYMENT_SIGNATURE", message: "Payment signature mismatch." } });
        return;
      }
      const verified = await store.markPaymentOrderVerified({
        orderId: order.orderId,
        providerPaymentId: parsed.data.razorpayPaymentId,
        actorId: req.user.id
      });
      res.json({ ok: true, order: verified });
    })
  );
  app.post(
    "/api/payments/webhooks/razorpay",
    asyncHandler(async (req, res) => {
      const sig = String(req.headers["x-razorpay-signature"] || "");
      const raw = req.rawBody || JSON.stringify(req.body);
      if (!paymentGateway.verifyWebhookSignature(raw, sig)) {
        res.status(401).json({ error: { code: "INVALID_WEBHOOK_SIGNATURE", message: "Invalid signature." } });
        return;
      }
      const eventId = String(req.headers["x-razorpay-event-id"] || `evt-${Date.now()}`);
      const bodyObj = req.body || {};
      const eventType = String(bodyObj.event || "payment.captured");
      const inserted = await store.recordPaymentEvent(eventId, "razorpay", eventType, "verified");
      const paymentEntity = bodyObj.payload?.payment?.entity;
      if (inserted && paymentEntity?.order_id && eventType === "payment.captured") {
        await store.markPaymentOrderVerified({
          orderId: paymentEntity.order_id,
          providerPaymentId: paymentEntity.id || "",
          actorId: "webhook:razorpay",
          note: `Settled via Razorpay webhook ${eventId}`
        });
      }
      res.json({ ok: true, idempotent: !inserted });
    })
  );
  app.post(
    "/api/tickets",
    rateLimit(15),
    asyncHandler(async (req, res) => {
      const parsed = CreateTicketSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Invalid ticket." }
        });
        return;
      }
      const ticket = await store.createSupportTicket({
        userId: req.user?.id,
        category: parsed.data.category,
        bookingRef: parsed.data.bookingRef,
        description: parsed.data.description
      });
      if (req.user?.id) {
        void adminControlStore.dispatchEventNotification({
          type: "sos_safety_alert",
          targetUserIds: [req.user.id],
          vars: {
            userName: req.user.displayName,
            refId: ticket.id,
            detail: parsed.data.category
          },
          ctaLabel: "View Support Hub",
          ctaRoute: "/safety"
        }).catch((err) => console.warn("[Notify] ticket alert skipped:", err));
      }
      res.status(201).json({ ticket });
    })
  );
  app.get(
    "/api/admin/overview",
    requireAuth,
    requireAdmin,
    asyncHandler(async (_req, res) => {
      res.json(await store.getAdminOverview());
    })
  );
  app.get(
    "/api/admin/users",
    requireAuth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const all = await store.listAllUsersAdmin();
      const rawLimit = Number(req.query.limit || 0);
      const rawOffset = Math.max(0, Number(req.query.offset || 0));
      if (rawLimit > 0) {
        res.json({
          users: all.slice(rawOffset, rawOffset + Math.min(rawLimit, 200)),
          total: all.length
        });
        return;
      }
      res.json({ users: all, total: all.length });
    })
  );
  app.post(
    "/api/admin/users",
    requireAuth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const parsed = AdminUserCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid user payload."
          }
        });
        return;
      }
      if ((parsed.data.role === "admin" || parsed.data.role === "moderator") && req.user.role !== "admin") {
        res.status(403).json({
          error: { code: "FORBIDDEN", message: "Only a full administrator can create admin or moderator accounts." }
        });
        return;
      }
      const result = await store.createAdminUser(parsed.data, req.user.displayName);
      if (result.conflict || !result.user) {
        res.status(409).json({
          error: { code: "USER_CONFLICT", message: result.conflict || "User already exists." }
        });
        return;
      }
      res.status(201).json({ user: result.user });
    })
  );
  app.patch(
    "/api/admin/users/:id",
    requireAuth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const parsed = AdminUserUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid user update fields."
          }
        });
        return;
      }
      if (parsed.data.role !== void 0 && req.user.role !== "admin") {
        res.status(403).json({
          error: { code: "FORBIDDEN", message: "Only a full administrator can assign or alter user roles." }
        });
        return;
      }
      const result = await store.updateAdminUser(req.params.id, parsed.data, req.user.displayName);
      if (result.notFound) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "User record not found." } });
        return;
      }
      if (result.conflict) {
        res.status(409).json({ error: { code: "USER_CONFLICT", message: result.conflict } });
        return;
      }
      res.json({ user: result.user });
    })
  );
  app.delete(
    "/api/admin/users/:id",
    requireAuth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      if (req.params.id === req.user.id) {
        res.status(400).json({
          error: { code: "SELF_DELETE_BLOCKED", message: "Cannot delete your active admin session account." }
        });
        return;
      }
      const hardDelete = String(req.query.permanent || "").toLowerCase() === "true";
      if (hardDelete && req.user.role !== "admin") {
        res.status(403).json({
          error: { code: "FORBIDDEN", message: "Only full administrators can permanently delete records." }
        });
        return;
      }
      const ok = await store.deleteAdminUser(req.params.id, hardDelete, req.user.displayName);
      if (!ok) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "User record not found." } });
        return;
      }
      res.json({ ok: true, id: req.params.id, hardDelete });
    })
  );
  app.post(
    "/api/admin/companions/:id/decision",
    requireAuth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const parsed = AdminModerationDecisionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Valid status & reason required." } });
        return;
      }
      const modRes = await store.moderateCompanion(
        req.params.id,
        parsed.data.status,
        parsed.data.reason,
        req.user.displayName
      );
      if (!modRes.ok) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "Companion record not found." } });
        return;
      }
      if (modRes.ownerUserId) {
        const statusLabel = parsed.data.status.replace("_", " ").toUpperCase();
        void adminControlStore.dispatchEventNotification({
          type: "companion_moderation",
          targetUserIds: [modRes.ownerUserId],
          vars: {
            companionName: modRes.name || "Companion Listing",
            statusLabel,
            reason: parsed.data.reason
          },
          ctaLabel: "Open Companion Hub",
          ctaRoute: "/dashboard"
        }).catch((err) => console.warn("[Notify] companion_moderation skipped:", err));
      }
      res.json({ ok: true, id: req.params.id, status: parsed.data.status });
    })
  );
  app.post(
    "/api/admin/tickets/:id/resolve",
    requireAuth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      await store.resolveTicket(req.params.id, req.user.displayName);
      res.json({ ok: true });
    })
  );
  app.post(
    "/api/admin/companions",
    requireAuth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const isBatch = Array.isArray(req.body?.profiles);
      if (isBatch) {
        const parsed2 = AdminBatchCompanionsSchema.safeParse(req.body);
        if (!parsed2.success) {
          res.status(400).json({
            error: {
              code: "VALIDATION_ERROR",
              message: parsed2.error.issues[0]?.message || "Invalid companion batch payload."
            }
          });
          return;
        }
        const created = [];
        for (const item of parsed2.data.profiles) {
          created.push(await adminControlStore.createAdminCompanion(item, req.user.displayName));
        }
        res.status(201).json({ companions: created });
        return;
      }
      const parsed = AdminCompanionProfileInputSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid companion profile fields."
          }
        });
        return;
      }
      const companion = await adminControlStore.createAdminCompanion(
        parsed.data,
        req.user.displayName
      );
      res.status(201).json({ companion, companions: [companion] });
    })
  );
  app.patch(
    "/api/admin/companions/:id",
    requireAuth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const parsed = AdminCompanionProfileInputSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid companion update payload."
          }
        });
        return;
      }
      const ok = await adminControlStore.updateAdminCompanion(
        req.params.id,
        parsed.data,
        req.user.displayName
      );
      if (!ok) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "Companion not found." } });
        return;
      }
      res.json({ ok: true });
    })
  );
  app.delete(
    "/api/admin/companions/:id",
    requireAuth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const ok = await adminControlStore.deleteAdminCompanion(req.params.id, req.user.displayName);
      if (!ok) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "Companion not found." } });
        return;
      }
      res.json({ ok: true });
    })
  );
  app.get(
    "/api/admin/payment-config",
    requireAuth,
    requireAdmin,
    asyncHandler(async (_req, res) => {
      res.json({ paymentConfig: await adminControlStore.getPaymentConfig() });
    })
  );
  app.put(
    "/api/admin/payment-config",
    requireAuth,
    requireStrictAdmin,
    asyncHandler(async (req, res) => {
      const parsed = PaymentConfigSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid payment configuration."
          }
        });
        return;
      }
      const { notifyUsers, ...configData } = parsed.data;
      const saved = await adminControlStore.savePaymentConfig(configData, req.user.displayName);
      if (notifyUsers) {
        void adminControlStore.dispatchEventNotification({
          type: "payment_qr_update",
          targetAudience: "all",
          vars: {
            merchantId: saved.upiMerchantId,
            city: "All Metro Hubs",
            platformFeeInr: saved.platformFeeInr
          },
          ctaLabel: "Explore Companions",
          ctaRoute: "/companions"
        }).catch((err) => console.warn("[Notify] payment_qr_update skipped:", err));
      }
      res.json({ paymentConfig: saved });
    })
  );
  app.get(
    "/api/admin/map-config",
    requireAuth,
    requireStrictAdmin,
    asyncHandler(async (_req, res) => {
      res.json({ mapConfig: await adminControlStore.getMapConfig() });
    })
  );
  app.put(
    "/api/admin/map-config",
    requireAuth,
    requireStrictAdmin,
    asyncHandler(async (req, res) => {
      const parsed = MapConfigSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid map configuration."
          }
        });
        return;
      }
      const saved = await adminControlStore.saveMapConfig(parsed.data, req.user.displayName);
      res.json({ mapConfig: saved });
    })
  );
  app.get(
    "/api/admin/popups",
    requireAuth,
    requireAdmin,
    asyncHandler(async (_req, res) => {
      res.json({ popups: await adminControlStore.listPopups(false) });
    })
  );
  app.post(
    "/api/admin/popups",
    requireAuth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const parsed = AdminPopupSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid popup configuration."
          }
        });
        return;
      }
      const popup = await adminControlStore.createPopup(parsed.data, req.user.displayName);
      res.status(201).json({ popup });
    })
  );
  app.patch(
    "/api/admin/popups/:id",
    requireAuth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const parsed = AdminPopupSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid popup update."
          }
        });
        return;
      }
      const popup = await adminControlStore.updatePopup(
        req.params.id,
        parsed.data,
        req.user.displayName
      );
      if (!popup) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "Popup not found." } });
        return;
      }
      res.json({ popup });
    })
  );
  app.delete(
    "/api/admin/popups/:id",
    requireAuth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      await adminControlStore.deletePopup(req.params.id, req.user.displayName);
      res.json({ ok: true });
    })
  );
  app.get(
    "/api/admin/plans",
    requireAuth,
    requireAdmin,
    asyncHandler(async (_req, res) => {
      res.json({ plans: await adminControlStore.listAllPlansAdmin() });
    })
  );
  app.post(
    "/api/admin/plans",
    requireAuth,
    requireStrictAdmin,
    asyncHandler(async (req, res) => {
      const parsed = SubscriptionPlanAdminSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid pricing plan payload."
          }
        });
        return;
      }
      const plan = await adminControlStore.upsertPlanAdmin(parsed.data, req.user.displayName);
      res.status(201).json({ plan });
    })
  );
  app.patch(
    "/api/admin/plans/:key",
    requireAuth,
    requireStrictAdmin,
    asyncHandler(async (req, res) => {
      const parsed = SubscriptionPlanAdminSchema.safeParse({
        ...req.body,
        key: req.params.key
      });
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid pricing plan update."
          }
        });
        return;
      }
      const plan = await adminControlStore.upsertPlanAdmin(
        { ...parsed.data, key: req.params.key },
        req.user.displayName
      );
      res.json({ plan });
    })
  );
  app.delete(
    "/api/admin/plans/:key",
    requireAuth,
    requireStrictAdmin,
    asyncHandler(async (req, res) => {
      await adminControlStore.deletePlanAdmin(req.params.key, req.user.displayName);
      res.json({ ok: true });
    })
  );
  app.get(
    "/api/admin/notifications-center",
    requireAuth,
    requireAdmin,
    asyncHandler(async (_req, res) => {
      res.json(await adminControlStore.getNotificationsCenterAdmin());
    })
  );
  app.put(
    "/api/admin/notification-config",
    requireAuth,
    requireStrictAdmin,
    asyncHandler(async (req, res) => {
      const parsed = NotificationConfigSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid notification rules configuration."
          }
        });
        return;
      }
      const saved = await adminControlStore.saveNotificationConfig(
        parsed.data,
        req.user.displayName
      );
      res.json({ config: saved });
    })
  );
  app.post(
    "/api/admin/notifications/broadcast",
    requireAuth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const parsed = AdminBroadcastNotificationSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message || "Invalid broadcast payload."
          }
        });
        return;
      }
      const d = parsed.data;
      const result = await adminControlStore.dispatchEventNotification({
        type: d.type,
        targetAudience: d.targetAudience,
        targetCity: d.targetCity,
        targetUserIds: d.targetUserIds,
        directPhoneOrEmail: d.directPhoneOrEmail,
        titleOverride: d.title,
        bodyOverride: d.body,
        priorityOverride: d.priority,
        ctaLabel: d.ctaLabel,
        ctaRoute: d.ctaRoute,
        forceInApp: d.sendInApp,
        forceWhatsapp: d.sendWhatsapp
      });
      await adminControlStore.recordBroadcastAudit(
        req.user.displayName,
        `Sent "${d.title}" to ${d.targetAudience} (inApp=${result.deliveredInApp}, waSent=${result.whatsappDispatched}, waManual=${result.manualLinksGenerated})`
      );
      res.status(201).json(result);
    })
  );
  app.post(
    "/api/admin/notifications/logs/:id/retry",
    requireAuth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const retried = await adminControlStore.retryWhatsappLog(req.params.id, req.user.displayName);
      if (!retried) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "Dispatch log not found." } });
        return;
      }
      res.json({ log: retried });
    })
  );
  app.post(
    "/api/admin/payments/:orderId/decision",
    requireAuth,
    requireStrictAdmin,
    asyncHandler(async (req, res) => {
      const parsed = AdminPaymentDecisionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Valid decision & note required." } });
        return;
      }
      const updated = await store.decideManualPaymentOrderAdmin(
        req.params.orderId,
        parsed.data.decision,
        parsed.data.note,
        req.user.displayName
      );
      if (!updated) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "Payment order not found." } });
        return;
      }
      res.json({ order: updated });
    })
  );
  app.post(
    "/api/admin/payments/:orderId/refund",
    requireAuth,
    requireStrictAdmin,
    asyncHandler(async (req, res) => {
      const parsed = AdminRefundSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Valid refund reason required." } });
        return;
      }
      const order = await store.getPaymentOrder(req.params.orderId);
      if (!order) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "Payment order not found." } });
        return;
      }
      const refundAmount = parsed.data.amountInr ?? order.amountInr;
      if (refundAmount > order.amountInr) {
        res.status(400).json({
          error: { code: "INVALID_REFUND_AMOUNT", message: "Refund amount cannot exceed original order total." }
        });
        return;
      }
      const gwRefund = await paymentGateway.initiateRefund({
        providerPaymentId: order.providerPaymentId,
        amountInr: refundAmount,
        reason: parsed.data.reason
      });
      const refund = await store.createRefundAdmin({
        orderId: order.orderId,
        amountInr: refundAmount,
        reason: parsed.data.reason,
        providerRefundId: gwRefund.providerRefundId,
        actorName: req.user.displayName,
        isPartial: refundAmount < order.amountInr
      });
      res.status(201).json({ refund, mode: gwRefund.mode });
    })
  );
  app.post(
    "/api/admin/reports/:id/decision",
    requireAuth,
    requireAdmin,
    asyncHandler(async (req, res) => {
      const parsed = AdminReportDecisionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Valid report resolution required." } });
        return;
      }
      const updated = await store.decideReportAdmin(
        req.params.id,
        parsed.data.status,
        parsed.data.resolutionNote,
        req.user.displayName,
        Boolean(parsed.data.suspendTargetUser)
      );
      if (!updated) {
        res.status(404).json({ error: { code: "NOT_FOUND", message: "Report record not found." } });
        return;
      }
      res.json({ report: updated });
    })
  );
  if (options?.enableSsrHtml || process.env.VERCEL === "1") {
    app.get("*", async (req, res, next) => {
      if (req.path.startsWith("/api/")) {
        next();
        return;
      }
      const lastSeg = req.path.split("/").pop() || "";
      if (lastSeg.includes(".")) {
        next();
        return;
      }
      try {
        const origin = resolveRequestOrigin(req);
        let companions = INITIAL_COMPANIONS;
        if (req.path.startsWith("/companions/")) {
          const slug = req.path.slice("/companions/".length).replace(/\/+$/, "");
          if (slug) {
            try {
              const match = await store.getApprovedCompanionBySlugOrId(slug);
              if (match) {
                companions = [match, ...INITIAL_COMPANIONS.filter((c) => c.id !== match.id)];
              }
            } catch {
            }
          }
        }
        const search = req.originalUrl.includes("?") ? req.originalUrl.slice(req.originalUrl.indexOf("?")) : "";
        const template = loadBuiltHtmlTemplate();
        const html = renderRouteSeoHtml(template, req.path, search, origin, companions);
        res.setHeader(
          "Cache-Control",
          "public, max-age=0, s-maxage=300, stale-while-revalidate=86400"
        );
        res.type("text/html; charset=utf-8").send(html);
      } catch (err) {
        next(err);
      }
    });
  }
  app.use((err, req, res, _next) => {
    const requestId = req.requestId || crypto7.randomBytes(6).toString("hex");
    console.error(`[SathiSarthi Server Error] [reqId=${requestId}] ${req.method} ${req.path}:`, err);
    const errMsg = err instanceof Error ? err.message : String(err || "");
    const lowerErr = errMsg.toLowerCase();
    if (err instanceof Error && err.message === "STORAGE_UNAVAILABLE") {
      res.status(503).json({
        error: {
          code: "STORAGE_NOT_CONFIGURED",
          message: "Database configuration is missing on the server. Configure SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY)."
        },
        errorCode: "STORAGE_NOT_CONFIGURED",
        requestId
      });
      return;
    }
    if (lowerErr.includes("unregistered api key") || lowerErr.includes("invalid api key") || lowerErr.includes("supabase admin_credentials error") || lowerErr.includes("supabase admin user check error") || lowerErr.includes("permission denied") || lowerErr.includes("schema cache") || lowerErr.includes("pgrst")) {
      res.status(503).json({
        error: {
          code: "SUPABASE_CONFIGURATION_ERROR",
          message: lowerErr.includes("api key") ? "Supabase rejected the server API key. Update SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY in Vercel and redeploy." : "Database service unavailable or migration pending in Supabase."
        },
        errorCode: "SUPABASE_CONFIGURATION_ERROR",
        requestId
      });
      return;
    }
    if (err instanceof Error && err.message.includes("SESSION_SECRET")) {
      res.status(503).json({
        error: {
          code: "SESSION_SECRET_MISSING",
          message: "Server session signing secret is not configured."
        },
        errorCode: "SESSION_SECRET_MISSING",
        requestId
      });
      return;
    }
    res.status(500).json({
      error: "Internal server error",
      message: "An unexpected server error occurred. Please try again shortly.",
      requestId
    });
  });
  return app;
}

// server/vercelEntry.ts
var cachedApp = null;
var initError = null;
function getApp() {
  if (cachedApp) return cachedApp;
  if (initError) throw initError;
  try {
    cachedApp = createApp({ enableSsrHtml: true });
    return cachedApp;
  } catch (err) {
    initError = err;
    throw err;
  }
}
function handler(req, res) {
  try {
    const app = getApp();
    return app(req, res);
  } catch (err) {
    const requestId = crypto8.randomBytes(6).toString("hex");
    console.error(`[SathiSarthi Vercel Init Error] [reqId=${requestId}]`, err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.setHeader("X-Request-Id", requestId);
      res.end(
        JSON.stringify({
          error: "Internal server error",
          message: "Serverless API handler failed during startup.",
          requestId
        })
      );
    }
  }
}
export {
  handler as default
};
