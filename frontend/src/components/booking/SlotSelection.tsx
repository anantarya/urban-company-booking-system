import React, { useState, useEffect, useMemo } from 'react';
import { format, addDays, startOfDay } from 'date-fns';
import { Slot, SlotFilters } from '../../types';
import { apiWithLoading } from '../../services/enhancedApi';
import { useLoading } from '../../hooks/useLoading';
import { useToast } from '../../contexts/ToastContext';
import { useBooking } from '../../contexts/BookingContext';
import LoadingSpinner from '../LoadingSpinner';
import './SlotSelection.css';

const SlotSelection: React.FC = () => {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [serviceTypes, setServiceTypes] = useState<string[]>([]);
  const [filters, setFilters] = useState<SlotFilters>({
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: format(addDays(new Date(), 7), 'yyyy-MM-dd'),
    limit: 20,
  });

  const { setSelectedSlot, state } = useBooking();
  const { addToast } = useToast();
  const isLoadingSlots = useLoading('slots-available');
  const isLoadingTypes = useLoading('service-types');

  // Load service types on component mount
  useEffect(() => {
    loadServiceTypes();
  }, []);

  // Load slots when filters change
  useEffect(() => {
    loadSlots();
  }, [filters]);

  const loadServiceTypes = async () => {
    try {
      const types = await apiWithLoading.slots.getServiceTypes();
      setServiceTypes(types);
    } catch (error) {
      console.error('Failed to load service types:', error);
      addToast('Failed to load service types', 'error');
    }
  };

  const loadSlots = async () => {
    try {
      const response = await apiWithLoading.slots.getAvailableSlots(filters);
      setSlots(response.slots);
    } catch (error) {
      console.error('Failed to load slots:', error);
      addToast('Failed to load available slots', 'error');
      setSlots([]);
    }
  };

  const handleFilterChange = (key: keyof SlotFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSlotSelect = (slot: Slot) => {
    setSelectedSlot(slot);
    addToast(`Selected ${slot.serviceType} service with ${slot.providerName}`, 'success');
  };

  const formatTime = (dateString: string) => {
    return format(new Date(dateString), 'h:mm a');
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM d, yyyy');
  };

  const groupedSlots = useMemo(() => {
    const groups: Record<string, Slot[]> = {};
    
    slots.forEach(slot => {
      const date = format(new Date(slot.startTime), 'yyyy-MM-dd');
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(slot);
    });

    // Sort slots within each date by start time
    Object.keys(groups).forEach(date => {
      groups[date].sort((a, b) => 
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      );
    });

    return groups;
  }, [slots]);

  const getServiceTypeColor = (serviceType: string) => {
    const colors = {
      electrician: 'bg-yellow-100 text-yellow-800',
      carpenter: 'bg-orange-100 text-orange-800',
      car_washer: 'bg-blue-100 text-blue-800',
    };
    return colors[serviceType as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="slot-selection">
      <div className="slot-selection-header">
        <h2>Select a Time Slot</h2>
        <p>Choose from available service appointments</p>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filters-grid">
          <div className="form-group">
            <label className="form-label">Service Type</label>
            <select
              className="form-control form-select"
              value={filters.serviceType || ''}
              onChange={(e) => handleFilterChange('serviceType', e.target.value || undefined)}
              disabled={isLoadingTypes}
            >
              <option value="">All Services</option>
              {serviceTypes.map(type => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Start Date</label>
            <input
              type="date"
              className="form-control"
              value={filters.startDate}
              min={format(new Date(), 'yyyy-MM-dd')}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">End Date</label>
            <input
              type="date"
              className="form-control"
              value={filters.endDate}
              min={filters.startDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Max Price</label>
            <input
              type="number"
              className="form-control"
              placeholder="Any price"
              value={filters.maxPrice || ''}
              onChange={(e) => handleFilterChange('maxPrice', e.target.value ? Number(e.target.value) : undefined)}
            />
          </div>
        </div>
      </div>

      {/* Slots Display */}
      <div className="slots-content">
        {isLoadingSlots ? (
          <div className="loading-section">
            <LoadingSpinner size="lg" message="Loading available slots..." />
          </div>
        ) : Object.keys(groupedSlots).length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📅</div>
            <h3>No Available Slots</h3>
            <p>Try adjusting your filters or selecting different dates</p>
            <button 
              className="btn btn-outline"
              onClick={() => setFilters(prev => ({ ...prev, serviceType: undefined, maxPrice: undefined }))}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="slots-by-date">
            {Object.entries(groupedSlots).map(([date, dateSlots]) => (
              <div key={date} className="date-group">
                <div className="date-header">
                  <h3>{formatDate(date)}</h3>
                  <span className="slot-count">{dateSlots.length} slots</span>
                </div>
                
                <div className="slots-grid">
                  {dateSlots.map((slot) => (
                    <div
                      key={slot.id}
                      className={`slot-card ${state.selectedSlot?.id === slot.id ? 'selected' : ''}`}
                      onClick={() => handleSlotSelect(slot)}
                    >
                      <div className="slot-header">
                        <span className={`service-badge ${getServiceTypeColor(slot.serviceType)}`}>
                          {slot.serviceType.replace('_', ' ')}
                        </span>
                        <div className="slot-price">${slot.price}</div>
                      </div>
                      
                      <div className="slot-provider">
                        <h4>{slot.providerName}</h4>
                        <div className="provider-rating">
                          ⭐ {slot.rating.toFixed(1)}
                        </div>
                      </div>
                      
                      <div className="slot-time">
                        <span className="time-range">
                          {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                        </span>
                        <span className="duration">({slot.duration}h)</span>
                      </div>
                      
                      {state.selectedSlot?.id === slot.id && (
                        <div className="selected-indicator">
                          ✅ Selected
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SlotSelection;
