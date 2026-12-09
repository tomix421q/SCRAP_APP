/** Minimal shape of a part record that can be shown to the user. */
export interface NamedPart {
	Material: string;
	Description: string | null;
	Side: string | null;
}

/** Display text of a part: `part number - description - side`, or only the part number without a description. */
export function formatPartName(part: NamedPart): string {
	return part.Description
		? `${part.Material} - ${part.Description} - ${part.Side ?? ''}`
		: part.Material;
}
