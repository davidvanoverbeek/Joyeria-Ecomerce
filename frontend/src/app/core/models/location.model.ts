export interface Country {
    id: string;
    name: string;
    isoCode: string;
}

export interface Comunity {
    id: string;
    name: string;
}

export interface Province {
    id: string;
    name: string;
    comunityId: string;
}