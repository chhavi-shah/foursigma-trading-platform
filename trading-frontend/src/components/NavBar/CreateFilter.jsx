import React from 'react';

const CreateFilter = ({ onPanelChange, activePanel }) => {
    const handlePanelClick = (type) => {
        onPanelChange(type);
        setHighlightedPanel(type);
    };

    const [highlightedPanel, setHighlightedPanel] = React.useState(activePanel);

    return (
        <ul className="create-filter flex gap-2">
            <li 
                onClick={() => handlePanelClick("create")} 
                className={`cursor-pointer transition-all duration-200 px-2.5 py-1 rounded-md text-xs ${
                    highlightedPanel === "create" 
                    ? "bg-cyan-600/50 text-white shadow-xs" 
                    : "text-slate-600 hover:bg-cyan-50/40 hover:text-cyan-600"
                }`}
            >
                Order
            </li>
            <li 
                onClick={() => handlePanelClick("filter")} 
                className={`cursor-pointer transition-all duration-200 px-2.5 py-1 rounded-md text-xs ${
                    highlightedPanel === "filter" 
                    ? "bg-cyan-600/50 text-white shadow-xs" 
                    : "text-slate-600 hover:bg-cyan-50/40 hover:text-cyan-600"
                }`}
            >
                Filter
            </li>
            <li 
                onClick={() => handlePanelClick("analysis")} 
                className={`cursor-pointer transition-all duration-200 px-2.5 py-1 rounded-md text-xs ${
                    highlightedPanel === "analysis" 
                    ? "bg-cyan-600/50 text-white shadow-xs" 
                    : "text-slate-600 hover:bg-cyan-50/40 hover:text-cyan-600"
                }`}
            >
                Analysis
            </li>
        </ul>
    );
}
export default CreateFilter;