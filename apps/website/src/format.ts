/** Whole rupees as the boards write them: "₹3,999", Indian digit grouping. */
export const rupees = (n: number): string => `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n)}`;
