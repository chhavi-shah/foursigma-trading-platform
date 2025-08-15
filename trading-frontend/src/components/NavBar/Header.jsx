import logo from '../../assets/4sigma.png';
import CreateFilter from './CreateFilter';
import './Header.css';

const Header = () => {
    return (
        <div className="header">
            <img src={logo} className="logo" alt="logo"/>
            <CreateFilter />
        </div>
    )
}

export default Header;