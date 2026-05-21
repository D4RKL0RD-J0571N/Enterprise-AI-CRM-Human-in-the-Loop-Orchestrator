import os
import json
from sqlalchemy import create_engine, MetaData, Table, select, text
from sqlalchemy.orm import sessionmaker
import sys

# Add current directory to path to import models
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    from models import Base
    from database import DATABASE_URL as SQLITE_URL
except ImportError:
    print("Could not import models or database. Make sure you are running from the server directory.")
    exit(1)

# Destination Postgres URL from env (e.g. Supabase connection string)
POSTGRES_URL = os.getenv("PROD_DATABASE_URL")

def migrate():
    if not POSTGRES_URL:
        print("ERROR: PROD_DATABASE_URL environment variable is not set.")
        print("Please set it to your Supabase/Postgres connection string.")
        return

    print(f"Source: {SQLITE_URL}")
    print(f"Destination: {POSTGRES_URL.split('@')[-1]}") # Mask password

    sqlite_engine = create_engine(SQLITE_URL)
    postgres_engine = create_engine(POSTGRES_URL)

    # 1. Create tables in Postgres if they don't exist
    print("Initializing schema on destination...")
    Base.metadata.create_all(postgres_engine)

    # 2. Reflect SQLite schema
    metadata = MetaData()
    metadata.reflect(bind=sqlite_engine)

    # 3. Transfer data table by table
    # Ordered to handle foreign keys if possible, or we disable them temporarily
    tables_to_migrate = [
        'users', 
        'clients', 
        'ai_configs', 
        'ai_datasets', 
        'conversations', 
        'messages', 
        'products', 
        'orders',
        'audit_logs',
        'security_audits',
        'notifications',
        'ai_config_snapshots'
    ]

    with postgres_engine.connect() as pg_conn:
        # Disable FK checks for the migration duration
        pg_conn.execute(text("SET session_replication_role = 'replica';"))
        
        for table_name in tables_to_migrate:
            if table_name not in metadata.tables:
                print(f"Skipping {table_name} (not in source)")
                continue

            print(f"Migrating {table_name}...")
            table = Table(table_name, metadata, autoload_with=sqlite_engine)
            
            with sqlite_engine.connect() as sqlite_conn:
                # Use _mapping for SQLAlchemy 2.0 compatibility
                result = sqlite_conn.execute(select(table)).fetchall()
                if not result:
                    print(f"  - No data in {table_name}")
                    continue
                    
                data = [dict(row._mapping) for row in result]
                
                # Clear existing data in destination
                pg_conn.execute(table.delete())
                
                # Batch insert
                pg_conn.execute(table.insert(), data)
                print(f"  - Successfully moved {len(data)} rows")
        
        # Re-enable FK checks
        pg_conn.execute(text("SET session_replication_role = 'origin';"))
        pg_conn.commit()
        
    print("\n✅ Migration to Postgres complete!")

if __name__ == "__main__":
    migrate()
