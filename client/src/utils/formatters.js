/**
 * Formats a single customization value into a human-readable string.
 * Handles primitives, arrays (of primitives/objects), and nested objects.
 */
export const formatCustomValue = (val) => {
    if (val === null || val === undefined) return 'N/A';

    // Handle Arrays
    if (Array.isArray(val)) {
        if (val.length === 0) return 'None';
        return val.map(item => {
            if (typeof item === 'object') {
                return item.name || item.title || item.label || JSON.stringify(item);
            }
            return String(item);
        }).join(', ');
    }

    // Handle Objects
    if (typeof val === 'object') {
        // Special case for common patterns if needed, otherwise general object formatting
        return Object.entries(val)
            .map(([k, v]) => `${camelToTitle(k)}: ${formatCustomValue(v)}`)
            .join(' | ');
    }

    return String(val);
};

/**
 * Filters and prepares customization data for display.
 * Removes technical keys and converts keys to Title Case.
 */
export const getDisplayableCustomization = (customization) => {
    if (!customization) return [];

    const technicalKeys = ['cuisineSelections', 'photos', 'selectedEvents', 'eventDetails', 'referencePhotos'];

    return Object.entries(customization)
        .filter(([k]) => !technicalKeys.includes(k))
        .map(([k, v]) => ({
            key: k,
            label: camelToTitle(k),
            value: formatCustomValue(v)
        }))
        .filter(item => item.value && item.value !== 'N/A' && item.value !== 'None');
};

/**
 * Converts camelCase or snake_case to Title Case.
 * Example: "maxGuests" -> "Max Guests", "user_id" -> "User Id"
 */
export const camelToTitle = (str) => {
    return str
        .replace(/([A-Z])/g, ' $1') // Split camelCase
        .replace(/_/g, ' ')         // Split snake_case
        .replace(/^\w/, c => c.toUpperCase()) // Capitalize first letter
        .trim();
};
