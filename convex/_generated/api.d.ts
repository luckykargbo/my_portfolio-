/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admins from "../admins.js";
import type * as agentKeys from "../agentKeys.js";
import type * as albums from "../albums.js";
import type * as auditEvents from "../auditEvents.js";
import type * as contactMessages from "../contactMessages.js";
import type * as disciplines from "../disciplines.js";
import type * as homePage from "../homePage.js";
import type * as invitations from "../invitations.js";
import type * as lib_auth from "../lib/auth.js";
import type * as lib_permissions from "../lib/permissions.js";
import type * as lib_validators from "../lib/validators.js";
import type * as media from "../media.js";
import type * as profile from "../profile.js";
import type * as projects from "../projects.js";
import type * as resources from "../resources.js";
import type * as siteSettings from "../siteSettings.js";
import type * as technologies from "../technologies.js";
import type * as timelineEntries from "../timelineEntries.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admins: typeof admins;
  agentKeys: typeof agentKeys;
  albums: typeof albums;
  auditEvents: typeof auditEvents;
  contactMessages: typeof contactMessages;
  disciplines: typeof disciplines;
  homePage: typeof homePage;
  invitations: typeof invitations;
  "lib/auth": typeof lib_auth;
  "lib/permissions": typeof lib_permissions;
  "lib/validators": typeof lib_validators;
  media: typeof media;
  profile: typeof profile;
  projects: typeof projects;
  resources: typeof resources;
  siteSettings: typeof siteSettings;
  technologies: typeof technologies;
  timelineEntries: typeof timelineEntries;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
