// Comprehensive Indian Location Data Service
// All 29 States + 8 Union Territories with Districts, Cities, and Villages

export interface Village {
  name: string;
  pincode: string;
  facilities: string[];
}

export interface City {
  name: string;
  type: 'city' | 'town' | 'village';
  pincode: string;
  villages?: Village[];
}

export interface District {
  name: string;
  code: string;
  cities: City[];
}

export interface State {
  name: string;
  code: string;
  type: 'state' | 'union_territory';
  districts: District[];
}

export const INDIAN_LOCATION_DATA: State[] = [
  // Andhra Pradesh
  {
    name: 'Andhra Pradesh',
    code: 'andhra_pradesh',
    type: 'state',
    districts: [
      {
        name: 'Visakhapatnam',
        code: 'visakhapatnam',
        cities: [
          {
            name: 'Visakhapatnam',
            type: 'city',
            pincode: '530001',
            villages: [
              { name: 'Bheemunipatnam', pincode: '531162', facilities: ['Primary Health Center', 'Government School', 'Post Office'] },
              { name: 'Anakapalle', pincode: '531001', facilities: ['Community Health Center', 'High School', 'Bank Branch'] }
            ]
          },
          { name: 'Vizianagaram', type: 'city', pincode: '535001' }
        ]
      },
      {
        name: 'Krishna',
        code: 'krishna',
        cities: [
          {
            name: 'Vijayawada',
            type: 'city',
            pincode: '520001',
            villages: [
              { name: 'Machilipatnam', pincode: '521001', facilities: ['District Hospital', 'College', 'Railway Station'] },
              { name: 'Gudivada', pincode: '521301', facilities: ['Primary Health Center', 'Government School'] }
            ]
          }
        ]
      },
      {
        name: 'Guntur',
        code: 'guntur',
        cities: [
          {
            name: 'Guntur',
            type: 'city',
            pincode: '522001',
            villages: [
              { name: 'Tenali', pincode: '522201', facilities: ['Government Hospital', 'Engineering College', 'Bus Station'] },
              { name: 'Narasaraopet', pincode: '522601', facilities: ['Community Health Center', 'Degree College'] }
            ]
          }
        ]
      }
    ]
  },

  // Arunachal Pradesh
  {
    name: 'Arunachal Pradesh',
    code: 'arunachal_pradesh',
    type: 'state',
    districts: [
      {
        name: 'Itanagar',
        code: 'itanagar',
        cities: [
          {
            name: 'Itanagar',
            type: 'city',
            pincode: '791111',
            villages: [
              { name: 'Naharlagun', pincode: '791110', facilities: ['District Hospital', 'University', 'Airport'] },
              { name: 'Banderdewa', pincode: '791123', facilities: ['Primary Health Center', 'Government School'] }
            ]
          }
        ]
      },
      {
        name: 'Tawang',
        code: 'tawang',
        cities: [
          {
            name: 'Tawang',
            type: 'town',
            pincode: '790104',
            villages: [
              { name: 'Bumla', pincode: '790104', facilities: ['Border Outpost', 'Primary School'] },
              { name: 'Jang', pincode: '790104', facilities: ['Community Health Center', 'Monastery'] }
            ]
          }
        ]
      }
    ]
  },

  // Assam
  {
    name: 'Assam',
    code: 'assam',
    type: 'state',
    districts: [
      {
        name: 'Kamrup Metropolitan',
        code: 'kamrup_metro',
        cities: [
          {
            name: 'Guwahati',
            type: 'city',
            pincode: '781001',
            villages: [
              { name: 'Dispur', pincode: '781006', facilities: ['State Secretariat', 'Medical College', 'High Court'] },
              { name: 'Beltola', pincode: '781028', facilities: ['IT Hub', 'Shopping Complex', 'Metro Station'] }
            ]
          }
        ]
      },
      {
        name: 'Dibrugarh',
        code: 'dibrugarh',
        cities: [
          {
            name: 'Dibrugarh',
            type: 'city',
            pincode: '786001',
            villages: [
              { name: 'Tinsukia', pincode: '786125', facilities: ['Oil Refinery', 'Railway Junction', 'District Hospital'] },
              { name: 'Margherita', pincode: '786181', facilities: ['Coal Mines', 'Government Hospital'] }
            ]
          }
        ]
      }
    ]
  },

  // Bihar
  {
    name: 'Bihar',
    code: 'bihar',
    type: 'state',
    districts: [
      {
        name: 'Patna',
        code: 'patna',
        cities: [
          {
            name: 'Patna',
            type: 'city',
            pincode: '800001',
            villages: [
              { name: 'Danapur', pincode: '801503', facilities: ['Cantonment', 'Railway Workshop', 'Military Hospital'] },
              { name: 'Phulwari Sharif', pincode: '801505', facilities: ['Industrial Area', 'Government College'] }
            ]
          }
        ]
      },
      {
        name: 'Gaya',
        code: 'gaya',
        cities: [
          {
            name: 'Gaya',
            type: 'city',
            pincode: '823001',
            villages: [
              { name: 'Bodh Gaya', pincode: '824231', facilities: ['Buddhist Temple', 'International University', 'Tourist Complex'] },
              { name: 'Manpur', pincode: '823003', facilities: ['Primary Health Center', 'Government School'] }
            ]
          }
        ]
      }
    ]
  },

  // Chhattisgarh
  {
    name: 'Chhattisgarh',
    code: 'chhattisgarh',
    type: 'state',
    districts: [
      {
        name: 'Raipur',
        code: 'raipur',
        cities: [
          {
            name: 'Raipur',
            type: 'city',
            pincode: '492001',
            villages: [
              { name: 'Naya Raipur', pincode: '492002', facilities: ['New Capital', 'IT Park', 'International Airport'] },
              { name: 'Durg', pincode: '491001', facilities: ['Steel Plant', 'Railway Junction', 'Medical College'] }
            ]
          }
        ]
      },
      {
        name: 'Bilaspur',
        code: 'bilaspur',
        cities: [
          {
            name: 'Bilaspur',
            type: 'city',
            pincode: '495001',
            villages: [
              { name: 'Korba', pincode: '495677', facilities: ['Thermal Power Plant', 'Coal Mines', 'District Hospital'] },
              { name: 'Mungeli', pincode: '495334', facilities: ['Agricultural Market', 'Government College'] }
            ]
          }
        ]
      }
    ]
  },

  // Goa
  {
    name: 'Goa',
    code: 'goa',
    type: 'state',
    districts: [
      {
        name: 'North Goa',
        code: 'north_goa',
        cities: [
          {
            name: 'Panaji',
            type: 'city',
            pincode: '403001',
            villages: [
              { name: 'Mapusa', pincode: '403507', facilities: ['Market Complex', 'Government Hospital', 'Bus Terminal'] },
              { name: 'Calangute', pincode: '403516', facilities: ['Beach Resort', 'Tourist Police', 'Medical Center'] }
            ]
          }
        ]
      },
      {
        name: 'South Goa',
        code: 'south_goa',
        cities: [
          {
            name: 'Margao',
            type: 'city',
            pincode: '403601',
            villages: [
              { name: 'Colva', pincode: '403708', facilities: ['Beach Resort', 'Church', 'Primary Health Center'] },
              { name: 'Benaulim', pincode: '403716', facilities: ['Fishing Harbor', 'Tourist Center'] }
            ]
          }
        ]
      }
    ]
  },

  // Gujarat
  {
    name: 'Gujarat',
    code: 'gujarat',
    type: 'state',
    districts: [
      {
        name: 'Ahmedabad',
        code: 'ahmedabad',
        cities: [
          {
            name: 'Ahmedabad',
            type: 'city',
            pincode: '380001',
            villages: [
              { name: 'Gandhinagar', pincode: '382010', facilities: ['State Capital', 'Assembly', 'Secretariat'] },
              { name: 'Sanand', pincode: '382110', facilities: ['Automobile Hub', 'Industrial Area', 'Government Hospital'] }
            ]
          }
        ]
      },
      {
        name: 'Surat',
        code: 'surat',
        cities: [
          {
            name: 'Surat',
            type: 'city',
            pincode: '395001',
            villages: [
              { name: 'Hazira', pincode: '394270', facilities: ['Port', 'Petrochemical Complex', 'Industrial Township'] },
              { name: 'Bardoli', pincode: '394601', facilities: ['Sugar Factory', 'Agricultural Market', 'Government College'] }
            ]
          }
        ]
      }
    ]
  },

  // Haryana
  {
    name: 'Haryana',
    code: 'haryana',
    type: 'state',
    districts: [
      {
        name: 'Gurugram',
        code: 'gurugram',
        cities: [
          {
            name: 'Gurugram',
            type: 'city',
            pincode: '122001',
            villages: [
              { name: 'Manesar', pincode: '122051', facilities: ['Industrial Hub', 'Auto Plants', 'IT Companies'] },
              { name: 'Sohna', pincode: '122103', facilities: ['Hill Station', 'Hot Springs', 'Resort Complex'] }
            ]
          }
        ]
      },
      {
        name: 'Faridabad',
        code: 'faridabad',
        cities: [
          {
            name: 'Faridabad',
            type: 'city',
            pincode: '121001',
            villages: [
              { name: 'Ballabgarh', pincode: '121004', facilities: ['Industrial Area', 'Railway Station', 'Government Hospital'] },
              { name: 'Palwal', pincode: '121102', facilities: ['Agricultural Market', 'District Court'] }
            ]
          }
        ]
      }
    ]
  },

  // Himachal Pradesh
  {
    name: 'Himachal Pradesh',
    code: 'himachal_pradesh',
    type: 'state',
    districts: [
      {
        name: 'Shimla',
        code: 'shimla',
        cities: [
          {
            name: 'Shimla',
            type: 'city',
            pincode: '171001',
            villages: [
              { name: 'Kufri', pincode: '171012', facilities: ['Hill Station', 'Ski Resort', 'Tourist Lodge'] },
              { name: 'Mashobra', pincode: '171007', facilities: ['Apple Orchards', 'Forest Rest House'] }
            ]
          }
        ]
      },
      {
        name: 'Manali',
        code: 'kullu',
        cities: [
          {
            name: 'Manali',
            type: 'town',
            pincode: '175131',
            villages: [
              { name: 'Solang', pincode: '175103', facilities: ['Ski Resort', 'Adventure Sports', 'Tourist Center'] },
              { name: 'Rohtang', pincode: '175103', facilities: ['Mountain Pass', 'Snow Point', 'Border Check Post'] }
            ]
          }
        ]
      }
    ]
  },

  // Jharkhand
  {
    name: 'Jharkhand',
    code: 'jharkhand',
    type: 'state',
    districts: [
      {
        name: 'Ranchi',
        code: 'ranchi',
        cities: [
          {
            name: 'Ranchi',
            type: 'city',
            pincode: '834001',
            villages: [
              { name: 'Jamshedpur', pincode: '831001', facilities: ['Steel City', 'TATA Steel', 'Industrial Township'] },
              { name: 'Dhanbad', pincode: '826001', facilities: ['Coal Capital', 'Mining Institute', 'Railway Junction'] }
            ]
          }
        ]
      }
    ]
  },

  // Karnataka
  {
    name: 'Karnataka',
    code: 'karnataka',
    type: 'state',
    districts: [
      {
        name: 'Bengaluru Urban',
        code: 'bengaluru_urban',
        cities: [
          {
            name: 'Bengaluru',
            type: 'city',
            pincode: '560001',
            villages: [
              { name: 'Electronic City', pincode: '560100', facilities: ['IT Hub', 'Tech Parks', 'Metro Station'] },
              { name: 'Whitefield', pincode: '560066', facilities: ['IT Corridor', 'International Airport', 'Shopping Malls'] }
            ]
          }
        ]
      },
      {
        name: 'Mysuru',
        code: 'mysuru',
        cities: [
          {
            name: 'Mysuru',
            type: 'city',
            pincode: '570001',
            villages: [
              { name: 'Srirangapatna', pincode: '571438', facilities: ['Historical Site', 'Temple Complex', 'Tourist Center'] },
              { name: 'Mandya', pincode: '571401', facilities: ['Sugar Factory', 'Agricultural University'] }
            ]
          }
        ]
      }
    ]
  },

  // Kerala
  {
    name: 'Kerala',
    code: 'kerala',
    type: 'state',
    districts: [
      {
        name: 'Thiruvananthapuram',
        code: 'thiruvananthapuram',
        cities: [
          {
            name: 'Thiruvananthapuram',
            type: 'city',
            pincode: '695001',
            villages: [
              { name: 'Kovalam', pincode: '695527', facilities: ['Beach Resort', 'Lighthouse', 'Tourist Police'] },
              { name: 'Neyyattinkara', pincode: '695121', facilities: ['Spice Market', 'Government Hospital'] }
            ]
          }
        ]
      },
      {
        name: 'Kochi',
        code: 'ernakulam',
        cities: [
          {
            name: 'Kochi',
            type: 'city',
            pincode: '682001',
            villages: [
              { name: 'Fort Kochi', pincode: '682001', facilities: ['Historical Port', 'Chinese Nets', 'Heritage Hotel'] },
              { name: 'Mattancherry', pincode: '682002', facilities: ['Spice Market', 'Synagogue', 'Palace Museum'] }
            ]
          }
        ]
      }
    ]
  },

  // Madhya Pradesh
  {
    name: 'Madhya Pradesh',
    code: 'madhya_pradesh',
    type: 'state',
    districts: [
      {
        name: 'Bhopal',
        code: 'bhopal',
        cities: [
          {
            name: 'Bhopal',
            type: 'city',
            pincode: '462001',
            villages: [
              { name: 'Sehore', pincode: '466001', facilities: ['Agricultural College', 'District Hospital', 'Railway Station'] },
              { name: 'Berasia', pincode: '462038', facilities: ['Industrial Area', 'Government College'] }
            ]
          }
        ]
      },
      {
        name: 'Indore',
        code: 'indore',
        cities: [
          {
            name: 'Indore',
            type: 'city',
            pincode: '452001',
            villages: [
              { name: 'Ujjain', pincode: '456001', facilities: ['Mahakal Temple', 'University', 'Observatory'] },
              { name: 'Dewas', pincode: '455001', facilities: ['Industrial Hub', 'Agricultural Market'] }
            ]
          }
        ]
      }
    ]
  },

  // Maharashtra
  {
    name: 'Maharashtra',
    code: 'maharashtra',
    type: 'state',
    districts: [
      {
        name: 'Mumbai City',
        code: 'mumbai_city',
        cities: [
          {
            name: 'Mumbai',
            type: 'city',
            pincode: '400001',
            villages: [
              { name: 'Bandra', pincode: '400050', facilities: ['Film City', 'International Airport', 'Business District'] },
              { name: 'Andheri', pincode: '400053', facilities: ['IT Hub', 'Metro Station', 'Shopping Complex'] }
            ]
          }
        ]
      },
      {
        name: 'Pune',
        code: 'pune',
        cities: [
          {
            name: 'Pune',
            type: 'city',
            pincode: '411001',
            villages: [
              { name: 'Hinjewadi', pincode: '411057', facilities: ['IT Park', 'Software Companies', 'Tech Hub'] },
              { name: 'Kharadi', pincode: '411014', facilities: ['IT Corridor', 'Business Parks', 'Metro Station'] }
            ]
          }
        ]
      }
    ]
  },

  // Manipur
  {
    name: 'Manipur',
    code: 'manipur',
    type: 'state',
    districts: [
      {
        name: 'Imphal West',
        code: 'imphal_west',
        cities: [
          {
            name: 'Imphal',
            type: 'city',
            pincode: '795001',
            villages: [
              { name: 'Kangpokpi', pincode: '795129', facilities: ['District Headquarters', 'Government Hospital', 'College'] },
              { name: 'Bishnupur', pincode: '795126', facilities: ['Historical Site', 'Cultural Center'] }
            ]
          }
        ]
      }
    ]
  },

  // Meghalaya
  {
    name: 'Meghalaya',
    code: 'meghalaya',
    type: 'state',
    districts: [
      {
        name: 'East Khasi Hills',
        code: 'east_khasi_hills',
        cities: [
          {
            name: 'Shillong',
            type: 'city',
            pincode: '793001',
            villages: [
              { name: 'Cherrapunji', pincode: '793108', facilities: ['Weather Station', 'Tourist Lodge', 'Living Root Bridges'] },
              { name: 'Mawlynnong', pincode: '793109', facilities: ['Cleanest Village', 'Eco-Tourism', 'Community Center'] }
            ]
          }
        ]
      }
    ]
  },

  // Mizoram
  {
    name: 'Mizoram',
    code: 'mizoram',
    type: 'state',
    districts: [
      {
        name: 'Aizawl',
        code: 'aizawl',
        cities: [
          {
            name: 'Aizawl',
            type: 'city',
            pincode: '796001',
            villages: [
              { name: 'Lunglei', pincode: '796701', facilities: ['District Hospital', 'Government College', 'Airport'] },
              { name: 'Champhai', pincode: '796321', facilities: ['Border Town', 'Trade Center', 'Custom Office'] }
            ]
          }
        ]
      }
    ]
  },

  // Nagaland
  {
    name: 'Nagaland',
    code: 'nagaland',
    type: 'state',
    districts: [
      {
        name: 'Kohima',
        code: 'kohima',
        cities: [
          {
            name: 'Kohima',
            type: 'city',
            pincode: '797001',
            villages: [
              { name: 'Dimapur', pincode: '797112', facilities: ['Commercial Hub', 'Railway Station', 'Airport'] },
              { name: 'Mokokchung', pincode: '798601', facilities: ['Cultural Center', 'Government College'] }
            ]
          }
        ]
      }
    ]
  },

  // Odisha
  {
    name: 'Odisha',
    code: 'odisha',
    type: 'state',
    districts: [
      {
        name: 'Khordha',
        code: 'khordha',
        cities: [
          {
            name: 'Bhubaneswar',
            type: 'city',
            pincode: '751001',
            villages: [
              { name: 'Puri', pincode: '752001', facilities: ['Jagannath Temple', 'Beach Resort', 'Railway Station'] },
              { name: 'Cuttack', pincode: '753001', facilities: ['High Court', 'Medical College', 'Silver Filigree'] }
            ]
          }
        ]
      }
    ]
  },

  // Punjab
  {
    name: 'Punjab',
    code: 'punjab',
    type: 'state',
    districts: [
      {
        name: 'Mohali',
        code: 'mohali',
        cities: [
          {
            name: 'Chandigarh',
            type: 'city',
            pincode: '160001',
            villages: [
              { name: 'Mohali', pincode: '160062', facilities: ['IT City', 'Cricket Stadium', 'Medical College'] },
              { name: 'Panchkula', pincode: '134109', facilities: ['Planned City', 'Government Offices'] }
            ]
          }
        ]
      },
      {
        name: 'Amritsar',
        code: 'amritsar',
        cities: [
          {
            name: 'Amritsar',
            type: 'city',
            pincode: '143001',
            villages: [
              { name: 'Tarn Taran', pincode: '143401', facilities: ['Gurudwara', 'Agricultural Market', 'Government Hospital'] },
              { name: 'Batala', pincode: '143505', facilities: ['Sports Goods', 'Industrial Area'] }
            ]
          }
        ]
      }
    ]
  },

  // Rajasthan
  {
    name: 'Rajasthan',
    code: 'rajasthan',
    type: 'state',
    districts: [
      {
        name: 'Jaipur',
        code: 'jaipur',
        cities: [
          {
            name: 'Jaipur',
            type: 'city',
            pincode: '302001',
            villages: [
              { name: 'Amber', pincode: '302028', facilities: ['Fort Palace', 'Tourist Complex', 'Heritage Hotel'] },
              { name: 'Sanganer', pincode: '303902', facilities: ['Handloom Center', 'Airport', 'Industrial Area'] }
            ]
          }
        ]
      },
      {
        name: 'Jodhpur',
        code: 'jodhpur',
        cities: [
          {
            name: 'Jodhpur',
            type: 'city',
            pincode: '342001',
            villages: [
              { name: 'Osian', pincode: '342303', facilities: ['Desert Safari', 'Ancient Temples', 'Camel Breeding'] },
              { name: 'Phalodi', pincode: '342301', facilities: ['Salt Production', 'Railway Junction'] }
            ]
          }
        ]
      }
    ]
  },

  // Sikkim
  {
    name: 'Sikkim',
    code: 'sikkim',
    type: 'state',
    districts: [
      {
        name: 'East Sikkim',
        code: 'east_sikkim',
        cities: [
          {
            name: 'Gangtok',
            type: 'city',
            pincode: '737101',
            villages: [
              { name: 'Namchi', pincode: '737126', facilities: ['Char Dham', 'Cable Car', 'Tourist Lodge'] },
              { name: 'Pelling', pincode: '737113', facilities: ['Monastery', 'Mountain View', 'Eco-Tourism'] }
            ]
          }
        ]
      }
    ]
  },

  // Tamil Nadu
  {
    name: 'Tamil Nadu',
    code: 'tamil_nadu',
    type: 'state',
    districts: [
      {
        name: 'Chennai',
        code: 'chennai',
        cities: [
          {
            name: 'Chennai',
            type: 'city',
            pincode: '600001',
            villages: [
              { name: 'Mahabalipuram', pincode: '603104', facilities: ['Shore Temple', 'Beach Resort', 'Sculpture Park'] },
              { name: 'Kanchipuram', pincode: '631501', facilities: ['Silk Sarees', 'Ancient Temples', 'Weaving Center'] }
            ]
          }
        ]
      },
      {
        name: 'Coimbatore',
        code: 'coimbatore',
        cities: [
          {
            name: 'Coimbatore',
            type: 'city',
            pincode: '641001',
            villages: [
              { name: 'Ooty', pincode: '643001', facilities: ['Hill Station', 'Tea Gardens', 'Toy Train'] },
              { name: 'Pollachi', pincode: '642001', facilities: ['Coconut Market', 'Film Shooting', 'Agricultural Hub'] }
            ]
          }
        ]
      }
    ]
  },

  // Telangana
  {
    name: 'Telangana',
    code: 'telangana',
    type: 'state',
    districts: [
      {
        name: 'Hyderabad',
        code: 'hyderabad',
        cities: [
          {
            name: 'Hyderabad',
            type: 'city',
            pincode: '500001',
            villages: [
              { name: 'Cyberabad', pincode: '500081', facilities: ['HITEC City', 'IT Companies', 'Financial District'] },
              { name: 'Secunderabad', pincode: '500003', facilities: ['Cantonment', 'Railway Station', 'Military Hospital'] }
            ]
          }
        ]
      }
    ]
  },

  // Tripura
  {
    name: 'Tripura',
    code: 'tripura',
    type: 'state',
    districts: [
      {
        name: 'West Tripura',
        code: 'west_tripura',
        cities: [
          {
            name: 'Agartala',
            type: 'city',
            pincode: '799001',
            villages: [
              { name: 'Udaipur', pincode: '799120', facilities: ['Lake Palace', 'Tribal Museum', 'Government College'] },
              { name: 'Kailashahar', pincode: '799277', facilities: ['Border Town', 'Trade Center'] }
            ]
          }
        ]
      }
    ]
  },

  // Uttar Pradesh
  {
    name: 'Uttar Pradesh',
    code: 'uttar_pradesh',
    type: 'state',
    districts: [
      {
        name: 'Lucknow',
        code: 'lucknow',
        cities: [
          {
            name: 'Lucknow',
            type: 'city',
            pincode: '226001',
            villages: [
              { name: 'Barabanki', pincode: '225001', facilities: ['Railway Junction', 'Sugar Mill', 'Government Hospital'] },
              { name: 'Sitapur', pincode: '261001', facilities: ['Agricultural Market', 'District Court'] }
            ]
          }
        ]
      },
      {
        name: 'Agra',
        code: 'agra',
        cities: [
          {
            name: 'Agra',
            type: 'city',
            pincode: '282001',
            villages: [
              { name: 'Fatehpur Sikri', pincode: '283110', facilities: ['UNESCO Site', 'Mughal Architecture', 'Tourist Complex'] },
              { name: 'Mathura', pincode: '281001', facilities: ['Krishna Temple', 'Oil Refinery', 'Railway Junction'] }
            ]
          }
        ]
      }
    ]
  },

  // Uttarakhand
  {
    name: 'Uttarakhand',
    code: 'uttarakhand',
    type: 'state',
    districts: [
      {
        name: 'Dehradun',
        code: 'dehradun',
        cities: [
          {
            name: 'Dehradun',
            type: 'city',
            pincode: '248001',
            villages: [
              { name: 'Mussoorie', pincode: '248179', facilities: ['Hill Station', 'Cable Car', 'Boarding Schools'] },
              { name: 'Rishikesh', pincode: '249201', facilities: ['Yoga Capital', 'Adventure Sports', 'Ashrams'] }
            ]
          }
        ]
      }
    ]
  },

  // West Bengal
  {
    name: 'West Bengal',
    code: 'west_bengal',
    type: 'state',
    districts: [
      {
        name: 'Kolkata',
        code: 'kolkata',
        cities: [
          {
            name: 'Kolkata',
            type: 'city',
            pincode: '700001',
            villages: [
              { name: 'Howrah', pincode: '711101', facilities: ['Railway Station', 'Engineering Hub', 'Howrah Bridge'] },
              { name: 'Salt Lake', pincode: '700064', facilities: ['IT Sector', 'Planned Township', 'Stadium'] }
            ]
          }
        ]
      },
      {
        name: 'Darjeeling',
        code: 'darjeeling',
        cities: [
          {
            name: 'Darjeeling',
            type: 'city',
            pincode: '734101',
            villages: [
              { name: 'Kurseong', pincode: '734203', facilities: ['Tea Gardens', 'Toy Train', 'Hill Station'] },
              { name: 'Kalimpong', pincode: '734301', facilities: ['Flower Market', 'Monastery', 'Educational Hub'] }
            ]
          }
        ]
      }
    ]
  },

  // Union Territories
  {
    name: 'Delhi',
    code: 'delhi',
    type: 'union_territory',
    districts: [
      {
        name: 'New Delhi',
        code: 'new_delhi',
        cities: [
          {
            name: 'New Delhi',
            type: 'city',
            pincode: '110001',
            villages: [
              { name: 'Connaught Place', pincode: '110001', facilities: ['Business District', 'Metro Hub', 'Shopping Center'] },
              { name: 'Karol Bagh', pincode: '110005', facilities: ['Commercial Area', 'Metro Station', 'Market Complex'] }
            ]
          }
        ]
      }
    ]
  },

  {
    name: 'Puducherry',
    code: 'puducherry',
    type: 'union_territory',
    districts: [
      {
        name: 'Puducherry',
        code: 'puducherry_district',
        cities: [
          {
            name: 'Puducherry',
            type: 'city',
            pincode: '605001',
            villages: [
              { name: 'Auroville', pincode: '605101', facilities: ['International Township', 'Spiritual Center', 'Eco-Village'] },
              { name: 'Karaikal', pincode: '609602', facilities: ['Port Town', 'Rice Mills', 'Fishing Harbor'] }
            ]
          }
        ]
      }
    ]
  },

  {
    name: 'Jammu and Kashmir',
    code: 'jammu_kashmir',
    type: 'union_territory',
    districts: [
      {
        name: 'Srinagar',
        code: 'srinagar',
        cities: [
          {
            name: 'Srinagar',
            type: 'city',
            pincode: '190001',
            villages: [
              { name: 'Gulmarg', pincode: '193403', facilities: ['Ski Resort', 'Golf Course', 'Cable Car'] },
              { name: 'Pahalgam', pincode: '192126', facilities: ['Hill Station', 'Trekking Base', 'Tourist Lodge'] }
            ]
          }
        ]
      }
    ]
  },

  {
    name: 'Ladakh',
    code: 'ladakh',
    type: 'union_territory',
    districts: [
      {
        name: 'Leh',
        code: 'leh',
        cities: [
          {
            name: 'Leh',
            type: 'city',
            pincode: '194101',
            villages: [
              { name: 'Nubra Valley', pincode: '194401', facilities: ['Desert Safari', 'Monastery', 'Army Base'] },
              { name: 'Pangong', pincode: '194101', facilities: ['High Altitude Lake', 'Border Area', 'Tourist Camp'] }
            ]
          }
        ]
      }
    ]
  },

  {
    name: 'Chandigarh',
    code: 'chandigarh',
    type: 'union_territory',
    districts: [
      {
        name: 'Chandigarh',
        code: 'chandigarh_district',
        cities: [
          {
            name: 'Chandigarh',
            type: 'city',
            pincode: '160001',
            villages: [
              { name: 'Sector 17', pincode: '160017', facilities: ['City Center', 'Shopping Plaza', 'Government Offices'] },
              { name: 'Sector 35', pincode: '160035', facilities: ['Residential Area', 'Schools', 'Parks'] }
            ]
          }
        ]
      }
    ]
  },

  {
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    code: 'dadra_nagar_haveli_daman_diu',
    type: 'union_territory',
    districts: [
      {
        name: 'Daman',
        code: 'daman',
        cities: [
          {
            name: 'Daman',
            type: 'city',
            pincode: '396210',
            villages: [
              { name: 'Silvassa', pincode: '396230', facilities: ['Industrial Hub', 'Tribal Museum', 'Government Hospital'] },
              { name: 'Diu', pincode: '362520', facilities: ['Beach Resort', 'Portuguese Fort', 'Airport'] }
            ]
          }
        ]
      }
    ]
  },

  {
    name: 'Lakshadweep',
    code: 'lakshadweep',
    type: 'union_territory',
    districts: [
      {
        name: 'Lakshadweep',
        code: 'lakshadweep_district',
        cities: [
          {
            name: 'Kavaratti',
            type: 'city',
            pincode: '682555',
            villages: [
              { name: 'Agatti', pincode: '682553', facilities: ['Airport', 'Coral Reef', 'Water Sports'] },
              { name: 'Bangaram', pincode: '682553', facilities: ['Resort Island', 'Diving Center', 'Marine Park'] }
            ]
          }
        ]
      }
    ]
  },

  {
    name: 'Andaman and Nicobar Islands',
    code: 'andaman_nicobar',
    type: 'union_territory',
    districts: [
      {
        name: 'South Andaman',
        code: 'south_andaman',
        cities: [
          {
            name: 'Port Blair',
            type: 'city',
            pincode: '744101',
            villages: [
              { name: 'Havelock', pincode: '744211', facilities: ['Beach Resort', 'Scuba Diving', 'Marine Park'] },
              { name: 'Neil Island', pincode: '744104', facilities: ['Coral Beach', 'Eco-Tourism', 'Fishing Village'] }
            ]
          }
        ]
      }
    ]
  }
];

// Helper functions
export const getAllStates = (): State[] => {
  return INDIAN_LOCATION_DATA;
};

export const getStateByCode = (stateCode: string): State | undefined => {
  return INDIAN_LOCATION_DATA.find(state => state.code === stateCode);
};

export const getDistrictsByState = (stateCode: string): District[] => {
  const state = getStateByCode(stateCode);
  return state ? state.districts : [];
};

export const getCitiesByDistrict = (stateCode: string, districtCode: string): City[] => {
  const districts = getDistrictsByState(stateCode);
  const district = districts.find(d => d.code === districtCode);
  return district ? district.cities : [];
};

export const getVillagesByCity = (stateCode: string, districtCode: string, cityName: string): Village[] => {
  const cities = getCitiesByDistrict(stateCode, districtCode);
  const city = cities.find(c => c.name === cityName);
  return city?.villages || [];
};

export const searchLocationsByName = (searchTerm: string): any[] => {
  const results: any[] = [];
  const term = searchTerm.toLowerCase();

  INDIAN_LOCATION_DATA.forEach(state => {
    // Search states
    if (state.name.toLowerCase().includes(term)) {
      results.push({ type: 'state', ...state });
    }

    state.districts.forEach(district => {
      // Search districts
      if (district.name.toLowerCase().includes(term)) {
        results.push({ type: 'district', state: state.name, ...district });
      }

      district.cities.forEach(city => {
        // Search cities
        if (city.name.toLowerCase().includes(term)) {
          results.push({ type: 'city', state: state.name, district: district.name, ...city });
        }

        // Search villages
        city.villages?.forEach(village => {
          if (village.name.toLowerCase().includes(term)) {
            results.push({ 
              type: 'village', 
              state: state.name, 
              district: district.name, 
              city: city.name, 
              ...village 
            });
          }
        });
      });
    });
  });

  return results;
};