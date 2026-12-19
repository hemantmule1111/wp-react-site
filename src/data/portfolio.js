// Websites we have delivered. Images live in public/images/projects (projectN-768x768.jpg).
const IMG = `${import.meta.env.BASE_URL}images/projects/`;
const ACF = 'This project was created by Wpart with the WordPress platform, utilizing the ACF - Advanced custom fields pro plugins and integrated web form solutions.';
const ELEMENTOR = 'Developed by Wpart using WordPress, the Elementor page builder, and custom web forms.';

// image = file name without size suffix. url/cta are optional (no button without a url).
// Entries named "Project N" are placeholders: set their real name, url and cta.
const list = [
  { name: 'Shree Mumbadevi Mandir', image: 'project26', text: ELEMENTOR, url: 'https://mumbadevi.org.in/', cta: 'Visit Website' },
  { name: 'Priyank Industrial Pumps', image: 'project27', text: ELEMENTOR, url: 'https://priyankindustrialpumps.com/', cta: 'View Website' },
  { name: 'K.S. Enterprises', image: 'project28', text: ELEMENTOR, url: 'https://ksenterprises.co.in/', cta: 'Go to Site' },
  { name: 'KKS Civiltech & Rope Access', image: 'project29', text: ELEMENTOR, url: 'https://kkscivilandropeaccess.com/', cta: 'Explore Site' },
  { name: 'Royal Business Forms', image: 'project30', text: ELEMENTOR, url: 'https://royalbusinessforms.com/', cta: 'Browse Now' },
  { name: 'MAG Machines', image: 'project31', text: ELEMENTOR, url: 'https://magmachines.com/', cta: 'Visit Website' },
  { name: 'Assam Holidays', image: 'project11', text: ACF, url: 'https://assamholidays.com/', cta: 'Visit Website' },
  { name: 'Franchising WA', image: 'project12', text: ACF, url: 'https://franchisingwa.com.au/', cta: 'Go to Site' },
  { name: 'Custom Fuel App', image: 'project13', text: ACF, url: 'https://customfuelapp.com/', cta: 'View Website' },
  { name: 'Saidatta Services', image: 'project1-1', text: ELEMENTOR, url: 'https://saidattaservices.com/', cta: 'Visit Website' },
  { name: 'Adam Suites', image: 'project14', text: ELEMENTOR, url: 'https://adamsuites.com/', cta: 'View Website' },
  { name: 'Aloha Mobile Fuel', image: 'project15', text: ELEMENTOR, url: 'https://alohamobilefuel.com/', cta: 'Browse Now' },
  { name: 'Blink Fuel', image: 'project17', text: ELEMENTOR, url: 'https://blinkfuel.com/', cta: 'Go to Site' },
  { name: 'SRC Doors', image: 'project4', text: ELEMENTOR, url: 'https://srcdoors.com/', cta: 'Explore Site' },
  { name: 'Kop Armsapts', image: 'project19', text: ELEMENTOR, url: 'https://koparmsapts.com/', cta: 'View Website' },
  { name: 'Industri Designs', image: 'project22', text: ELEMENTOR, url: 'https://industridesigns.com/', cta: 'Browse Now' },
  { name: 'Highwings Realtors', image: 'project21', text: ELEMENTOR, url: 'https://www.highwingsrealtors.com/', cta: 'Visit Website' },
  { name: 'Skills2Zen', image: 'project6', text: ELEMENTOR, url: 'https://skills2zen.com/', cta: 'Visit Website' },
  { name: 'Southwest Propane', image: 'project3', text: ELEMENTOR, url: 'https://southwestpropane.org/', cta: 'Visit Website' },
  { name: 'Brainstorm International', image: 'project10', text: ELEMENTOR, url: 'https://www.brainstorminternational.co.in/', cta: 'Visit Website' },
  { name: 'Printery Dubai', image: 'project20', text: ELEMENTOR, url: 'https://printerydubai.com/', cta: 'Visit Website' },
  { name: 'VK Web', image: 'project23', text: ELEMENTOR, url: 'https://vkweb.fr/', cta: 'Visit Website' },
  { name: 'Barefoot Bushcraft', image: 'project25', text: ELEMENTOR, url: 'https://barefootbushcraft.com/', cta: 'Visit Website' },
  { name: 'Jyoti Labs', image: 'project5', text: ELEMENTOR, url: 'https://www.jyothylabs.com/', cta: 'Visit Website' },
  { name: 'Unique Wedding', image: 'project9', text: ELEMENTOR, url: 'https://www.u-wed.com/', cta: 'Visit Website' },
];

export const portfolio = list.map((p) => ({ ...p, image: `${IMG}${p.image}-768x768.jpg` }));
