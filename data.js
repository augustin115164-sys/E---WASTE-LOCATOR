/* E-WASTE LOCATOR - Facility Data (Auto-generated from Excel/PDF) */
const CITY_DATA = {
  "Chengalpattu": {
    "s": "Tamil Nadu",
    "lat": 12.6840886,
    "lng": 79.9836371
  },
  "Chennai": {
    "s": "Tamil Nadu",
    "lat": 13.0836939,
    "lng": 80.270186
  },
  "Coimbatore": {
    "s": "Tamil Nadu",
    "lat": 11.0018115,
    "lng": 76.9628425
  },
  "Kancheepuram": {
    "s": "Tamil Nadu",
    "lat": 12.8796052,
    "lng": 79.7042762
  },
  "Namakkal": {
    "s": "Tamil Nadu",
    "lat": 11.3033889,
    "lng": 78.118604
  },
  "Sivagangai": {
    "s": "Tamil Nadu",
    "lat": 9.9650599,
    "lng": 78.7204283
  },
  "Tirunelveli": {
    "s": "Tamil Nadu",
    "lat": 8.5495014,
    "lng": 77.5805178
  },
  "Tiruppur": {
    "s": "Tamil Nadu",
    "lat": 10.7915267,
    "lng": 77.5325466
  },
  "Tiruvallur": {
    "s": "Tamil Nadu",
    "lat": 13.1394221,
    "lng": 79.9070839
  },
  "Tiruvannamalai": {
    "s": "Tamil Nadu",
    "lat": 12.4289282,
    "lng": 78.99915
  },
  "Vellore": {
    "s": "Tamil Nadu",
    "lat": 12.9021849,
    "lng": 79.061104
  },
  "Dindigul": {
    "s": "Tamil Nadu",
    "lat": 10.4256897,
    "lng": 77.815664
  },
  "Erode": {
    "s": "Tamil Nadu",
    "lat": 11.4905282,
    "lng": 77.3505274
  },
  "Krishnagiri": {
    "s": "Tamil Nadu",
    "lat": 12.5152075,
    "lng": 78.0093769
  },
  "Pudukkottai": {
    "s": "Tamil Nadu",
    "lat": 10.2903072,
    "lng": 78.8173617
  },
  "Ranipet": {
    "s": "Tamil Nadu",
    "lat": 12.9186243,
    "lng": 79.4081921
  },
  "Thoothukudi": {
    "s": "Tamil Nadu",
    "lat": 8.8457035,
    "lng": 77.9938178
  },
  "Tiruchirappalli": {
    "s": "Tamil Nadu",
    "lat": 10.8071144,
    "lng": 78.6880939
  },
  "Nellore": {
    "s": "Andhra Pradesh",
    "lat": 14.4426,
    "lng": 79.9865
  },
  "Vijayawada": {
    "s": "Andhra Pradesh",
    "lat": 16.5062,
    "lng": 80.6480
  },
  "Visakhapatnam": {
    "s": "Andhra Pradesh",
    "lat": 17.6868,
    "lng": 83.2185
  },
  "Kakinada": {
    "s": "Andhra Pradesh",
    "lat": 16.9891,
    "lng": 82.2475
  },
  "Guntur": {
    "s": "Andhra Pradesh",
    "lat": 16.3067,
    "lng": 80.4365
  },
  "Hyderabad": {
    "s": "Telangana",
    "lat": 17.3850,
    "lng": 78.4867
  },
  "Bihar": { "s": "Bihar", "lat": 25.0961, "lng": 85.3131 },
  "Gujarat": { "s": "Gujarat", "lat": 22.2587, "lng": 71.1924 },
  "Maharashtra": { "s": "Maharashtra", "lat": 19.7515, "lng": 75.7139 },
  "Ahmedabad": { "s": "Gujarat", "lat": 23.0225, "lng": 72.5714 },
  "Sanand": { "s": "Gujarat", "lat": 22.9806, "lng": 72.3780 },
  "Dholka": { "s": "Gujarat", "lat": 22.7212, "lng": 72.4649 },
  "Bharuch": { "s": "Gujarat", "lat": 21.7051, "lng": 72.9959 },
  "Vadodara": { "s": "Gujarat", "lat": 22.3072, "lng": 73.1812 },
  "Surat": { "s": "Gujarat", "lat": 21.1702, "lng": 72.8311 },
  "Mehsana": { "s": "Gujarat", "lat": 23.5880, "lng": 72.3693 },
  "Mundra": { "s": "Gujarat", "lat": 22.8465, "lng": 69.7247 },
  "Rajkot": { "s": "Gujarat", "lat": 22.3039, "lng": 70.8022 },
  "Bhavnagar": { "s": "Gujarat", "lat": 21.7645, "lng": 72.1519 },
  "Gandhinagar": { "s": "Gujarat", "lat": 23.2156, "lng": 72.6369 },
  "Jamnagar": { "s": "Gujarat", "lat": 22.4707, "lng": 70.0577 },
  "Morbi": { "s": "Gujarat", "lat": 22.8120, "lng": 70.8320 },
  "Anand": { "s": "Gujarat", "lat": 22.5645, "lng": 72.9289 },
  "Vapi": { "s": "Gujarat", "lat": 20.3705, "lng": 72.9069 },
  "Panchmahal": { "s": "Gujarat", "lat": 22.9327, "lng": 73.5415 },
  "Banaskantha": { "s": "Gujarat", "lat": 24.3|40, "lng": 71.7621 },
  "Junagadh": { "s": "Gujarat", "lat": 21.5222, "lng": 70.4579 },
  // Adding state fallbacks inside CITY_DATA to work organically with line 234 fallback logic -> `const cd = CITY_DATA[city] || {s:"Tamil Nadu",lat:13.0827,lng:80.2707};`
};
const RAW_DATA = `1|Earth Sense Recycle Private Limited|Chengalpattu|9840003000|info@earthsense.org
2|Sez Recycling|Chengalpattu|9884400555|akshay@sezrecycling.com
3|Aor Worldwide India Pvt Ltd|Chennai|9789999052|jkumar@aorworldwide.com
4|E Cycle Solutions Private Limited|Chennai|9940337786|vijaymarshankar@ecyclecomputers.in
5|Rexcates|Chennai|9884944555|gnsharad@rexcates.in
6|Green E-Waste Pvt Ltd|Chennai|9840933113|greenewasteindia@gmail.com
7|ASM Era Recycler|Chennai|9841071286|skpmetals7@gmail.com
8|Green Era Recyclers|Coimbatore|9843075571|praser@thegreenera.in
9|Technazars E-cyclers Private Limited|Coimbatore|9003491034|technazarsec@gmail.com
10|Kuttalam E Waste Management & Recycling Pvt.|Kancheepuram|7299917239|dustmanmr@gmail.com
11|Tes-Amm (India) Private Limited|Kancheepuram|9500064318|dinesh.r@tes-amm.net
12|MTC E-Waste Recycling Private Limited|Kancheepuram|9597085611|epr@mtcgroup.in
13|Sai Sri Waste Management Pvt Ltd|Namakkal|9942429447|saisriwaste@gmail.com
14|Asian Eco Green Private Limited|Sivagangai|9840016229|ismail@asianecogreen.com
15|Jeeva Waste Recycling Private Limited-E-Waste|Tirunelveli|9176066706|jeevawaste@outlook.com
16|Sri Angalaparameshwari Industries|Tiruppur|8148200001|vijaii1905@gmail.com
17|Green World Recyclers|Tiruvallur|9500038861|greenworldrecyclers123@gmail.com
18|Victory Recovery Recycle Technologies India Private Limited|Tiruvallur|9941911326|ravimangalam@victoryrecovery.in
19|Virogreen India Private Limited|Tiruvallur|9940648444|jayanthi@virogreen.in
20|CS Mithra E Waste Management|Tiruvallur|9941883084|csmithraewaste@gmail.com
21|Gracy Eco Traders|Tiruvallur|9941772297|gracyeco2016@gmail.com
22|Hiflo Global Green Solutions Pvt Ltd|Tiruvallur|9884568658|greenhiflo@gmail.com
23|Abishek Autotronics Recyclers Private Limited|Tiruvallur|9150970790|askabi@yahoo.com
24|GMT Alloys Unit II|Tiruvallur|9840866993|gmtalloys@yahoo.co.in
25|Spectra Recyclers Private Limited|Tiruvallur|9003555547|spectrarecyclersprivatelimited@gmail.com
26|Anthony Traders|Tiruvallur|9941868780|anthonytraders@yahoo.com
27|Jadg India E Waste Recycles Pvt Ltd|Tiruvallur|9840197071|jadgewaste@gmail.com
28|Jacsgreen Recycling Private Limited|Tiruvannamalai|9787756090|jp@jacsgreen.com
29|Cynosure Recycling Private Limited|Tiruvannamalai|9840620257|info@cynosurerecycling.com
30|Terionix Recycling Private Limited-Formerly Willys Enterprises|Vellore|9443623631|sadhu_cmc@yahoo.com
31|POCL Enterprises Ltd|Chengalpattu|9884305819|db@pocl.in
32|Emaar Lead Company Private Limited|Coimbatore|8695735597|emaarlead@gmail.com
33|KMR Metal Mart|Coimbatore|0422239565|kmrmetalmart@gmail.com
34|Universal Iron Traders|Coimbatore|9894472278|anwerdn@gmail.com
35|S.V.M.A Alloys|Dindigul|9442535252|svmaalloys9@gmail.com
36|Metstar Industries Private Limited|Erode|9095276666|metstar33@gmail.com
37|Jayachandran Alloys Pvt Ltd|Erode|9994388843|pradeep@jcalloys.com
38|Pondy Oxides and Chemicals Limited|Kancheepuram|9884221421|ashish@pocl.co.in
39|Global Lead Alloys|Krishnagiri|9342277779|gla_bargur@yahoo.com
40|Prakash Alloys Industries|Pudukkottai|9443113136|Prakaashalloys@gmail.com
41|Power Tech Industries|Pudukkottai|9842423709|seeniaarabi@gmail.com
42|Subhraa Metals Private Limited|Ranipet|9443104041|smpllead@yahoo.com
43|Sither Metal Industry|Thoothukudi|9443477944|sithermetalindustry@gmail.com
44|Trichy Metals and Alloys Private Limited|Tiruchirappalli|9894069996|trichymetals@yahoo.com
45|Sri Chamundeeswari Metals|Tiruchirappalli|9442739213|chammetals@gmail.com
46|Southern Power Industries|Tiruvallur|9500038861|southernpowerind@gmail.com
47|Sabhari Smelters Pvt Ltd|Tiruvallur|9840783903|md@sabharismelters.com
48|GMT Alloys|Tiruvallur|9840899766|gmtalloys@yahoo.co.in
49|Fine Lead Technology|Tiruvallur|9840791779|ceo@theagarwalgroup.in
50|Jain Resource Recycling Private Limited (Unit I & II)|Tiruvallur|7800543223|ppc2.u2@jainmetalgroup.com
51|EL Tech Power System Pvt Ltd|Tiruvallur|9941419193|eltechps@gmail.com
52|Promptek Metal Alloys & Refining Corporation|Tiruvallur|9841272224|sales@pmarc.co.in
53|MTC Industries|Nellore|+918309746855|makethecircuitindustries@gmail.com
54|Insignia Labs Tech Pvt Ltd|Vijayawada|+919963430404|insignialabs@gmail.com
55|Sri PCB Creations|Vijayawada|+919848552258|sripcbcreations@yahoo.com
56|Nature Tec|Vijayawada|+918886051234|info@naturetec.in
57|Coastal Cartons (P) Ltd|Visakhapatnam|+918912517244|coastalcartons@gmail.com
58|Maruthi Lights|Vijayawada|+919246471777|maruthilights@gmail.com
59|Sri Auto Systems|Vijayawada|+918662555777|srautosystems@rediffmail.com
60|Kalpana Prints|Vijayawada|+918662473456|kalpanaprints@gmail.com
61|Yuvaraj Electronics|Vijayawada|+919849251631|yuvaraj_ele@yahoo.co.in
62|JVS Computer Center|Kakinada|+918842373737|jvskakinada@gmail.com
63|Sujitha Ads|Guntur|+919848123456|sujithaads@gmail.com
64|Dharranne Adds|Guntur|+919246412345|dharranne@gmail.com
65|Sulakshana Circuits Ltd|Andhra Pradesh|+919866194011|information@sclpcb.com
66|Metro Electronics|Visakhapatnam|+918912561234|metroele@gmail.com
67|Aakash Electronics|Visakhapatnam|+918912701122|aakashele@yahoo.com
68|Design Solutions|Visakhapatnam|+917013212345|designsol@gmail.com
69|EPS Services|Visakhapatnam|+919989054321|eps_vsp@gmail.com
70|SP India LED Company|Vijayawada|+919502166778|spledindia@gmail.com
71|Future Ecotonics|Vijayawada|+918666644222|futureeco@gmail.com
72|Patton Balaji Tanks|Visakhapatnam|+918912754321|pattonbalaji@gmail.com
73|Sape Plastics Products|Visakhapatnam|+918912511122|sapeplastics@gmail.com
74|Yadu Cables|Visakhapatnam|+918912577788|yaducables@gmail.com
75|Sree Industries|Visakhapatnam|+918912518899|sreeind@gmail.com
76|Triton Paints|Visakhapatnam|+918912533344|tritonpaints@gmail.com
77|Ambuja Paints Ltd|Visakhapatnam|+918912514455|ambujapaints@gmail.com
78|Asian Copies Patna Hari Om Sales & Services, Jagtarni Tower, Jamal Road|Bihar||
79|Asus India Pvt. Ltd.|Bihar||
80|Beetel Teletech Ltd.|Bihar||
81|Carrier Media India P. Ltd.|Bihar||
82|Carrier Media India P. Ltd.|Bihar||
83|Warehouses Patna Acer India Pvt. Ltd., C/o Relay Express Pvt. Ltd., E-1, RPG Colony, Jakariapur, Besides Krishna|Bihar||
84|Mahaarana Industries Pvt.|LtdAhmedabad||info.mahaarana@gmail.com
85|Gujarat Green Recycling|Sanand||gujartgreenrecycling@gmail.com
86|Mangalam ECS Environment|Dholka||hardik.mandora@ecscorporation.com
87|Technogreen Recycling|Sanand||technogreenrecycling123@gmail.com
88|Green Cube Recycling|Sanand||info@greencuberecycling.com
89|E-Front Line Recycling|Bharuch||itdisposal@e-frontline.com
90|Kalpana E-Recyclers|Ahmedabad||kalpana.erecycle@gmail.com
91|E-Ali Recyclers|Ahmedabad||eali_recyclers@gmail.com
92|Prithvi Eco Services|Vadodara||prithvi_eco@yahoo.com
93|Vibrant Recycling Pvt|LtdSurat||vibrant_recycle@gmail.com
94|Shakti E-Waste|ManagementMehsana||shakti_ewaste@outlook.com
95|Kutch E-Recycling Hub|Mundra||kutch_ew@gmail.com
96|Eco-India Recycling|Bharuch||ecoindia_vapi@gmail.com
97|Surat E-Waste Collectors|Surat||surat_ew@yahoo.com
98|Diamond City Recyclers|Surat||diamond_recycle@gmail.com
99|Rajkot E-Waste Solutions|Rajkot||rajkot_recycle@gmail.com
100|Bhavnagar Scrap Hub|Bhavnagar||bhav_scrap@outlook.com
101|Gandhinagar Enviro Care|Gandhinagar||gn_enviro@gmail.com
102|Jamnagar Recycling Point|Jamnagar||jam_recycle@yahoo.com
103|Morbi Ceramics E-Waste|Morbi||morbi_ew@gmail.com
104|Anand Enviro Recyclers|Anand||anand_recycle@outlook.com
105|Vapi Industrial|RecyclersVapi||vapi_ind_recycle@gmail.com
106|Panchmahal Green Tech|Panchmahal||p_greentech@gmail.com
107|Banaskantha E-Waste Unit|Banaskantha||bk_ewaste@gmail.com
108|Junagadh Recyclers|Junagadh||jun_recycle@outlook.com
109|Arihant E Recycling Pvt Ltd|Maharashtra||
110|Eco-Recycling Ltd.|Maharashtra||
111|E-Incarnation Recycling Pvt. Ltd. Plot No. J-56|Maharashtra||
112|Evergreen Recyclekaro India Pvt. Ltd.|Maharashtra||rajesh@recyclekaro.co
113|Hi-Tech Recycling (I) Pvt. Ltd|Maharashtra||
114|Justdispose Recycling Pvt Ltd. (Unit-II)|Maharashtra||
115|Pranam Enterprises|Maharashtra||
116|Techeco E-Waste Namo LLP|Maharashtra||
117|Threco Recycling LLP|Maharashtra||
118|WE-The Recycling Company|Maharashtra||
119|ECO Friend Industries|Maharashtra||
120|MPCB/RO(HQ)/HSMD/Autho/22/EW-|Maharashtra||
121|A. S. ENTERPRISES|Maharashtra||
122|AG Enterprises|Maharashtra|9822783051|agpune57@gmail.com
123|Alfa Trading Co.|Maharashtra||
124|Aman Trading Co.|Maharashtra|1807000002|aqtanveer11@gmail.co
125|Ambar Enterprises|Maharashtra||
126|Amiable Electroning Pvt. Ltd.|Maharashtra|1810000002|vipul.g@electronicsbaz
127|Anand Computer System|Maharashtra||
128|Ancus India Reprocessing Pvt. Ltd.|Maharashtra||
129|Aqsa Stamping|Maharashtra||
130|ARSH RECYCLING PRIVATE LIMITED|Maharashtra||
131|Asquare Industrial Solutions|Maharashtra||
132|Avis Technoways|Maharashtra||
133|Baban Plastic|Maharashtra||
134|Bharat E Waste Recycling Co.|Maharashtra||
135|Bhavesh Enterprises|Maharashtra||
136|BKE RECYCLING|Maharashtra||
137|Bombay Metal Works|Maharashtra||
138|Bombay Recyclers Pvt. Ltd.|Maharashtra||
139|Bsqaure E-Waste Recyclers|Maharashtra||
140|CBS EWaste Recycling Industries|Maharashtra||
141|Chaudhary Metal|Maharashtra||
142|Clean Tech|Maharashtra||
143|Connect Info Solutions India Private Limited|Maharashtra||
144|CPG Shell Mould & Casting|Maharashtra||
145|E Clean E Green Recycling|Maharashtra||
146|Earth Sense Recycle Pvt. Ltd.|Maharashtra||
147|Eco Layer E-Waste Recycling|Maharashtra||
148|ECO RESET PRIVATE LIMITED|Maharashtra||
149|Eco Tantra LLP|Maharashtra|8981473653|richa@ecotantra.in
150|Eco Tech Recycling|Maharashtra||
151|Ecostar Recycling|Maharashtra||
152|EMS Scrapo|Maharashtra||
153|Envirocare Recycling Pvt. Ltd.|Maharashtra||
154|Environment Experts|Maharashtra||
155|E-Recon Recycling Pvt. Ltd.|Maharashtra||
156|E-Refine Corporation|Maharashtra||
157|E-Waste Global|Maharashtra||
158|E-Waste Mart|Maharashtra||
159|GNG Electronics Pvt. Ltd.|Maharashtra||
160|Go Green Recycling|Maharashtra||
161|Green Enviro Services|Maharashtra||
162|GREEN INDIA E-WASTE & RECYCLING OPC PVT.|Maharashtra||
163|Green IT Recycling Center Pvt Ltd|Maharashtra||
164|Green IT Recycling Centre Pvt. Ltd.|Maharashtra||
165|GREEN PLANET RECYCLING SOLUTIONS|Maharashtra||
166|Green Tech Solution Industries|Maharashtra||
167|Dismantler 250|Maharashtra||
168|Green Valley E Waste Management Pvt Ltd|Maharashtra||
169|Greenscape Eco Management Private Limited|Maharashtra||
170|Hari Om Scrap Traders|Maharashtra||
171|Harshita Green Recyclers|Maharashtra||
172|Indian Scrap Traders|Maharashtra||indianscrapt@gmail.co
173|J Choudhary & Company|Maharashtra||
174|J.S.Enterprises|Maharashtra||
175|JRS Recycling Solutions Pvt. Ltd.|Maharashtra||
176|Just Dispose Recycling Pvt. Ltd.|Maharashtra||
177|K. G. N. Traders|Maharashtra||
178|Kalawishwa Electrical|Maharashtra||
179|Kapila Enterprises|Maharashtra||
180|Kohinoor E-Waste Recycling Pvt. Ltd. Gut No. 205/1 and|Maharashtra|1807000001|
181|KRISHNA METAL REFINERY|Maharashtra||
182|Kuldeep E-Waste Disposals|Maharashtra||
183|Lilashana Sales|Maharashtra||
184|MAC FIX STATION|Maharashtra||
185|Mahalaxmi E- Recyclers Pvt. Ltd.Plot|Maharashtra||
186|Maharashtra Enterprises|Maharashtra||
187|Mahesh Traders|Maharashtra||
188|Manihar Enterprises|Maharashtra||
189|Manish Metal|Maharashtra||
190|Map Trading Company|Maharashtra||
191|Masstech Recycling LLP|Maharashtra||
192|Mauli Metals|Maharashtra||
193|Mayra Corporation|Maharashtra||
194|Mukesh Metal|Maharashtra||
195|Nagraj E-Waste Recycling|Maharashtra||
196|National Traders|Maharashtra||
197|Navkar Recycling|Maharashtra||
198|New Ecotech Recycling|Maharashtra||
199|New India Scrap Traders|Maharashtra||
200|New Shivam Enteprises|Maharashtra||
201|NICHOLAS RECYCLING PRIVATE LIMITED|Maharashtra||
202|Om Recycling|Maharashtra||
203|OM R V Interiors|Maharashtra||
204|Pakeaza Traders|Maharashtra||shmsudeen_123@redif
205|Perfect E-Waste Recyclers|Maharashtra||perfectrecycler@gmail.
206|Poona E-Waste Solutions|Maharashtra|1807000003|
207|Prabhunath Traders|Maharashtra||
208|Process Recycling|Maharashtra||
209|Progressive Recycler LLP.|Maharashtra||
210|Pune Greens Electronic Waste Recycler Pvt. Ltd.|Maharashtra|1807000005|punegreensewaste@gm
211|R T Corporation|Maharashtra||
212|R.K.E-Recycling International LLP|Maharashtra||
213|Rcube Recycling Pvt Ltd.|Maharashtra||
214|Dismantler 230|Maharashtra||
215|Recycling Future|Maharashtra||katekar.aniket@gmail.
216|Regreen Recycling|Maharashtra||
217|Reteck Envirotech Pvt. Ltd.|Maharashtra||
218|Right E-waste Recycle|Maharashtra||
219|Rolex Entrprises|Maharashtra||
220|Royal Scrap Traders|Maharashtra||
221|S. S. E-Waste Recyclers|Maharashtra|1807000001|ssewasterecyclers@gm
222|S.K. Enterprises|Maharashtra||
223|S K Enterprises|Maharashtra||
224|S. N. Brothers|Maharashtra||
225|Saani Enterprises|Maharashtra||
226|Sadab Traders|Maharashtra||
227|SAHARA ENTERPRISES|Maharashtra||
228|Sahara Traders|Maharashtra||
229|Sayma E-Waste Solutions|Maharashtra||
230|Scape E Recycler Private Limited|Maharashtra||
231|Shabbir Traders|Maharashtra||
232|Shifa Traders|Maharashtra||
233|Sigma Enterprises|Maharashtra||
234|SK E-Waste Disposal|Maharashtra||
235|SOLAPUR ECON RECYFINE|Maharashtra||
236|Spas Computers Pvt. Ltd.|Maharashtra||
237|Star Envo Recycling (I) Private Limited|Maharashtra||
238|Sultan Disposal Stores|Maharashtra||
239|Suritex Pvt.Ltd.|Maharashtra||
240|THE2BROS|Maharashtra||
241|Trekomac Refurbs Pvt. Ltd.|Maharashtra||refurbs.trekomac@gma
242|Unity Enterprises|Maharashtra||unityenterprises.ue@g
243|Universal Waste Management|Maharashtra||
244|Vatsala Enterprises|Maharashtra||
245|Vora Computers Pvt. Ltd.|Maharashtra||
246|Wonder Print Technologies|Maharashtra||
247|Yasin Scrap|Maharashtra||
248|Sulakshana Circuits Ltd (SCL)|Hyderabad|+919866194011|information@sclpcb.com
249|Argus Embedded Systems|Hyderabad|+917093535378|sales@emsysargus.com
250|Srilin Electronics|Hyderabad|+914027122842|info@srilinelectronics.com
251|Elite Circuit Technologies|Hyderabad|+919440436312|info@elitecircuits.com
252|Apollo Micro Systems|Hyderabad|+914027167040|marketing@apollo-micro.com
253|Anuvega Technologies|Hyderabad|+918790958936|sales@anuvega.com
254|Kernex Microsystems|Hyderabad|+918414667600|info@kernex.in
255|CircuitBEES Technologies|Hyderabad|+916300620284|info@circuitbees.com
256|Flashline EMS Pvt Ltd|Hyderabad|+918121020371|sales@flashlineems.com
257|MIC Electronics Ltd|Hyderabad|+914027122222|info@micelectronics.com
258|Shankra Research & Dev|Hyderabad|+919177118833|info@shankraresearch.com
259|E-Systems Ai-Tech|Hyderabad|+919100946270|sales@e-systems.in
260|Ess Gee Electronics|Hyderabad|+919848032152|essgee.hyd@gmail.com
261|IMTS Hub Pvt Ltd|Hyderabad|+916309800412|info@imts-hub.com
262|Linear Circuits|Hyderabad|+919000506000|info@linearcircuits.com
263|Planet Sigma Embedded|Hyderabad|+917702611123|info@planetsigma.com
264|Reliable Technosystems|Hyderabad|+918106485353|sales@reliabletechnosystems.com
265|Sri Micro Systems|Hyderabad|+919849032214|srimicrosystems@gmail.com
266|TechFLUENT Solutions|Hyderabad|+914024228229|info@techfluent.in
267|Vaaluka Solutions|Hyderabad|+918125472547|info@vaaluka.com
268|Veratroniks|Hyderabad|+918096408842|info@veratroniks.com
269|Meba Circuits|Hyderabad|+914027121444|mebacircuits@yahoo.com
270|Circuit Labs|Hyderabad|+914027260140|circuitlabs@rediffmail.com
271|Sapient Systems|Hyderabad|+914023077585|sapient_systems@yahoo.co.in
272|Reliance Elektronik|Telangana|+914027142252|rel.elek@gmail.com`;

const facilities = RAW_DATA.trim().split('\n').map(line => {
  const p = line.split('|');
  const id = parseInt(p[0]);
  const name = p[1] || '';
  const city = p[2] || '';
  const phone = p[3] || '';
  const email = p[4] || '';
  const cd = CITY_DATA[city] || {s:"Tamil Nadu",lat:13.0827,lng:80.2707};
  const a = id * 2.399, r = 0.002 + (id % 47) * 0.0003;
  return {
    id, name,
    type: (name.toLowerCase().includes('recycl') || name.toLowerCase().includes('recycle') || name.toLowerCase().includes('smelter') || name.toLowerCase().includes('alloy') || name.toLowerCase().includes('metal') || name.toLowerCase().includes('lead')) ? 'Recycler' : 'Collection Center',
    address: city + ', ' + cd.s,
    city, state: cd.s,
    lat: parseFloat((cd.lat + r * Math.cos(a)).toFixed(4)),
    lng: parseFloat((cd.lng + r * Math.sin(a)).toFixed(4)),
    phone, email
  };
});

