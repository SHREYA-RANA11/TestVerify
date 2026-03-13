import React from 'react';
import { Calendar, Filter } from 'lucide-react';

const HistoryFilters = ({ filters, onFilterChange }) => {
  return (
    <div className="history-filters">
      <div className="filter-group">
        <Calendar size={16} className="filter-icon" />
        <select 
          value={filters.dateRange}
          onChange={(e) => onFilterChange({ ...filters, dateRange: e.target.value })}
        >
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="all">All Time</option>
        </select>
      </div>

      <div className="filter-group">
        <Filter size={16} className="filter-icon" />
        <select 
          value={filters.product}
          onChange={(e) => onFilterChange({ ...filters, product: e.target.value })}
        >
          <option value="all">All Products</option>
          <option value="Turmeric">Turmeric</option>
          <option value="Cumin">Cumin</option>
          <option value="Coriander">Coriander</option>
          <option value="Milk">Milk</option>
          <option value="Honey">Honey</option>
        </select>
      </div>

      <div className="filter-group">
        <select 
          value={filters.quality}
          onChange={(e) => onFilterChange({ ...filters, quality: e.target.value })}
        >
          <option value="all">All Qualities</option>
          <option value="Premium">Premium</option>
          <option value="Standard">Standard</option>
          <option value="Low">Low</option>
          <option value="Invalid">Invalid</option>
        </select>
      </div>
    </div>
  );
};

export default HistoryFilters;