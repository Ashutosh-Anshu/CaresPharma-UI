export function getBrandPart1(name: string): string {
    if (!name) return '';
    if (name.toLowerCase() === 'carespharma') return 'Cares';
    
    const parts = name.split(' ');
    if (parts.length > 1) {
        return parts.slice(0, Math.ceil(parts.length / 2)).join(' ');
    }
    return name.substring(0, Math.ceil(name.length / 2));
}

export function getBrandPart2(name: string): string {
    if (!name) return '';
    if (name.toLowerCase() === 'carespharma') return 'Pharma';
    
    const parts = name.split(' ');
    if (parts.length > 1) {
        return ' ' + parts.slice(Math.ceil(parts.length / 2)).join(' ');
    }
    return name.substring(Math.ceil(name.length / 2));
}
