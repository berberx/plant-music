import pandas as pd

df = pd.read_csv("raw_data.csv")
ts = pd.to_datetime(df["timestamp"], format="ISO8601")

# Includes 09:00:00 through 11:59:59
morning_window = ts.dt.hour.between(9, 11)
filtered = df[morning_window]
filtered_ts = ts[morning_window]

for date_str, group in filtered.groupby(filtered_ts.dt.strftime("%Y-%m-%d")):
    group.to_csv(f"{date_str}_morning.csv", index=False)

afternoon_window = ts.dt.hour.between(13, 16)
filtered = df[afternoon_window]
filtered_ts = ts[afternoon_window]

for date_str, group in filtered.groupby(filtered_ts.dt.strftime("%Y-%m-%d")):
    group.to_csv(f"{date_str}_afternoon.csv", index=False)

evening_window = ts.dt.hour.between(18, 21)
filtered = df[evening_window]
filtered_ts = ts[evening_window]

for date_str, group in filtered.groupby(filtered_ts.dt.strftime("%Y-%m-%d")):
    group.to_csv(f"{date_str}_evening.csv", index=False)


