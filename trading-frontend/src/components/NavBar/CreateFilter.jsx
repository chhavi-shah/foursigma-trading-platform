const CreateFilter = ({ onPanelChange, activePanel }) => {
    const handlePanelClick = (type) => {
        onPanelChange(type);
    };

    return (
        <ul className="create-filter">
            <li 
                onClick={() => handlePanelClick("create")} 
                className={`cursor-pointer transition-colors ${
                    activePanel === "create" 
                    ? "text-cyan-600 font-semibold" 
                    : "hover:text-cyan-600"
                }`}
            >
                Create Order
            </li>
            <li 
                onClick={() => handlePanelClick("filter")} 
                className={`cursor-pointer transition-colors ${
                    activePanel === "filter" 
                    ? "text-cyan-600 font-semibold" 
                    : "hover:text-cyan-600"
                }`}
            >
                Filter
            </li>
            <li 
                onClick={() => handlePanelClick("analysis")} 
                className={`cursor-pointer transition-colors ${
                    activePanel === "analysis" 
                    ? "text-cyan-600 font-semibold" 
                    : "hover:text-cyan-600"
                }`}
            >
                Analysis
            </li>
        </ul>
    );
}
export default CreateFilter;