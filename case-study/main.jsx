// The SASC Waterloo case study from the first version of ahmedhaiqa.com.
import { createRoot } from 'react-dom/client';
import { SascCaseStudy } from './src/SascCaseStudy.jsx';
import './page.css';

const home = new URL('../../', location.href).href;
createRoot(document.getElementById('root')).render(<SascCaseStudy onBack={() => { location.href = home; }} />);
