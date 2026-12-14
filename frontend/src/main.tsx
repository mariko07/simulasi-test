import {createRoot} from 'react-dom/client';
import { Toaster } from './components/common/Toaster';
import { isBackoffice } from './services/surface';
import './index.css';

// Only the app for this domain is loaded: the member site never receives the admin screens' code.
const root = createRoot(document.getElementById('root')!);
(isBackoffice ? import('./BackofficeApp') : import('./App')).then(({ default: Root }) => root.render(<><Root /><Toaster /></>));
