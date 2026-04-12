export enum DemoRequestStatus {
    New = 0,
    InReview = 1,
    Contacted = 2,
    Converted = 3,
    Discarded = 4
}

export interface BookDemoRequest {
    requestorName: string;
    email: string;
    phone: string;
    pharmacyName?: string;
    notes?: string;
}

export interface DemoRequestResponse extends BookDemoRequest {
    id: string;
    status: DemoRequestStatus;
    createdAt: string;
}
