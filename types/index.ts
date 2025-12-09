export interface User {
  id: string;
  email: string;
  createdAt: Date;
}

export interface Field {
  id: number;
  ownerId: string | null;
  coordinates: FieldCoordinates;
  customName: string | null;
  websiteLink: string | null;
  description: string | null;
  imageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface FieldCoordinates {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
  centerLat: number;
  centerLng: number;
}

export interface Purchase {
  id: string;
  userId: string;
  fieldIds: number[];
  amount: number;
  status: "pending" | "completed" | "simulated";
  createdAt: Date;
}

export interface DubaiBoundary {
  type: "FeatureCollection";
  features: {
    type: "Feature";
    properties: {
      name: string;
    };
    geometry: {
      type: "Polygon" | "MultiPolygon";
      coordinates: number[][][] | number[][][][];
    };
  }[];
}

export interface FieldUpdateInput {
  customName?: string;
  websiteLink?: string;
  description?: string;
  imageUrl?: string;
}

