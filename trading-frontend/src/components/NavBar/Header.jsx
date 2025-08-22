import logo from '../../assets/4σ.png';
import CreateFilter from './CreateFilter';
import './Header.css';

const Header = ({ onPanelChange, activePanel }) => {
    return (
        <div className="header">
            <img src={logo} className="logo" alt="logo"/>
            <CreateFilter onPanelChange={onPanelChange} activePanel={activePanel} />
        </div>
    )
}

export default Header;