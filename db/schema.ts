import { sqliteTable, text, integer, primaryKey } from 'drizzle-orm/sqlite-core';
export const spaces=sqliteTable('spaces',{id:text('id').primaryKey(),name:text('name').notNull(),owner:text('owner').notNull(),kind:text('kind').notNull(),created:integer('created').notNull()});
export const members=sqliteTable('members',{space:text('space').notNull(),user:text('user').notNull(),email:text('email').notNull(),role:text('role').notNull()},t=>[primaryKey({columns:[t.space,t.user]})]);
export const records=sqliteTable('records',{id:text('id').primaryKey(),space:text('space').notNull(),user:text('user').notNull(),kind:text('kind').notNull(),title:text('title').notNull(),content:text('content').notNull(),meta:text('meta').notNull(),updated:integer('updated').notNull()});
export const invitations=sqliteTable('invitations',{token:text('token').primaryKey(),space:text('space').notNull(),email:text('email').notNull(),role:text('role').notNull(),expires:integer('expires').notNull()});



export const localModelConfig=sqliteTable('local_model_config',{id:text('id').primaryKey(),secret:text('secret').notNull(),model:text('model').notNull(),thinking:integer('thinking').notNull(),tested:integer('tested').notNull()});
