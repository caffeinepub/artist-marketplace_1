import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface Order {
    id: string;
    status: string;
    itemId: string;
    createdAt: bigint;
    buyerPrincipal: Principal;
    stripeSessionId: string;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface Item {
    id: string;
    title: string;
    active: boolean;
    imageUrls: Array<ExternalBlob>;
    createdAt: bigint;
    description: string;
    artistPrincipal: Principal;
    category: string;
    priceInCents: bigint;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface UserProfile {
    bio: string;
    displayName: string;
    termsAccepted: boolean;
    artistStatement: string;
    profilePhotoUrl?: ExternalBlob;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    acceptTerms(): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    createItem(title: string, description: string, category: string, priceInCents: bigint, imageUrls: Array<ExternalBlob>): Promise<string>;
    createOrder(itemId: string, stripeSessionId: string): Promise<string>;
    deleteItem(itemId: string): Promise<void>;
    getAllActiveItems(): Promise<Array<Item>>;
    getAllOrders(): Promise<Array<Order>>;
    getAllUsers(): Promise<Array<{
        principal: Principal;
        role: UserRole;
        profile?: UserProfile;
    }>>;
    getCallerItemOrders(): Promise<Array<Order>>;
    getCallerItems(): Promise<Array<Item>>;
    getCallerOrders(): Promise<Array<Order>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getItem(itemId: string): Promise<Item | null>;
    getOrder(orderId: string): Promise<Order | null>;
    getStats(): Promise<{
        itemCount: bigint;
        orderCount: bigint;
        userCount: bigint;
    }>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    hasAcceptedTerms(): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    toggleItemActive(itemId: string): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateItem(itemId: string, title: string, description: string, category: string, priceInCents: bigint, imageUrls: Array<ExternalBlob>): Promise<void>;
}
