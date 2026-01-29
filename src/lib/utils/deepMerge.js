export function deepMerge(target, source) {
    if (!source) {
        return target;
    }

    const output = { ...target };

    for (const key in source) {
        if (source[key] !== null && typeof source[key] === 'object') {
            if (Array.isArray(source[key])) {
                // For arrays, replace completely rather than merge
                output[key] = [...source[key]];
            } else {
                // For objects, merge recursively
                output[key] = deepMerge(target[key] || {}, source[key]);
            }
        } else {
            output[key] = source[key];
        }
    }

    return output;
}