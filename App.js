import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
} from "react-native";

const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";
const DEFAULT_CITY = "Maricá";

const descriptionForCode = (code) => {
  // Map simplificado para weathercode do Open-Meteo
  const map = {
    0: { text: "Céu limpo", emoji: "☀️" },
    1: { text: "Predomínio de sol", emoji: "🌤️" },
    2: { text: "Parcialmente nublado", emoji: "⛅" },
    3: { text: "Nublado", emoji: "☁️" },
    45: { text: "Nevoeiro", emoji: "🌫️" },
    48: { text: "Nevoeiro", emoji: "🌫️" },
    51: { text: "Garoa leve", emoji: "🌦️" },
    53: { text: "Garoa moderada", emoji: "🌦️" },
    55: { text: "Garoa intensa", emoji: "🌧️" },
    56: { text: "Garoa congelante leve", emoji: "🌧️" },
    57: { text: "Garoa congelante intensa", emoji: "🌧️" },
    61: { text: "Chuva fraca", emoji: "🌧️" },
    63: { text: "Chuva moderada", emoji: "🌧️" },
    65: { text: "Chuva forte", emoji: "🌧️" },
    66: { text: "Chuva congelante leve", emoji: "🌧️" },
    67: { text: "Chuva congelante forte", emoji: "🌧️" },
    71: { text: "Neve fraca", emoji: "❄️" },
    73: { text: "Neve moderada", emoji: "❄️" },
    75: { text: "Neve forte", emoji: "❄️" },
    77: { text: "Granizo", emoji: "🧊" },
    80: { text: "Pancadas isoladas", emoji: "🌦️" },
    81: { text: "Pancadas moderadas", emoji: "🌧️" },
    82: { text: "Pancadas fortes", emoji: "⛈️" },
    85: { text: "Pancadas de neve fracas", emoji: "❄️" },
    86: { text: "Pancadas de neve fortes", emoji: "❄️" },
    95: { text: "Trovoadas", emoji: "⛈️" },
    96: { text: "Trovoadas com granizo leve", emoji: "⛈️" },
    99: { text: "Trovoadas com granizo forte", emoji: "⛈️" },
  };
  return map[code] || { text: "Condição desconhecida", emoji: "🌡️" };
};

export default function App() {
  const [city, setCity] = useState(DEFAULT_CITY);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    const trimmed = city.trim();
    if (!trimmed) {
      setError("Digite o nome da cidade.");
      return;
    }

    Keyboard.dismiss();
    setLoading(true);
    setError("");
    setWeather(null);

    try {
      // 1) Geocoding para obter lat/lon a partir do nome
      const geoRes = await fetch(
        `${GEOCODE_URL}?name=${encodeURIComponent(trimmed)}&count=1&language=pt`
      );
      const geoJson = await geoRes.json();
      const place = geoJson?.results?.[0];
      if (!place) {
        throw new Error("Cidade não encontrada.");
      }

      const { latitude, longitude, name, country } = place;

      // 2) Previsão atual
      const weatherRes = await fetch(
        `${WEATHER_URL}?latitude=${latitude}&longitude=${longitude}&current_weather=true&temperature_unit=celsius&windspeed_unit=ms`
      );
      const weatherJson = await weatherRes.json();
      const current = weatherJson?.current_weather;
      if (!current) {
        throw new Error("Não foi possível obter o clima agora.");
      }

      const { text, emoji } = descriptionForCode(current.weathercode);

      setWeather({
        name,
        country,
        temp: Math.round(current.temperature),
        wind: Math.round(current.windspeed),
        description: text,
        emoji,
      });
    } catch (err) {
      const message =
        err?.message === "Cidade não encontrada."
          ? err.message
          : err?.message || "Erro inesperado. Tente novamente.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Previsão em tempo real</Text>
          </View>
          <Text style={styles.title}>Previsão do Tempo</Text>
          <Text style={styles.subtitle}>
            Busque pelo nome da cidade e veja temperatura, vento e condição do tempo.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Cidade</Text>
          <TextInput
            placeholder="Ex.: Maricá, Rio de Janeiro"
            placeholderTextColor="#cbd5e1"
            value={city}
            onChangeText={setCity}
            onSubmitEditing={handleSearch}
            style={styles.input}
            returnKeyType="search"
          />
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSearch}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#0f172a" />
            ) : (
              <Text style={styles.buttonText}>Buscar</Text>
            )}
          </TouchableOpacity>

          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>

        {weather && (
          <View style={styles.result}>
            <Text style={styles.cityName}>
              {weather.emoji} {weather.name}
              {weather.country ? `, ${weather.country}` : ""}
            </Text>
            <Text style={styles.temperature}>{weather.temp}°C</Text>
            <Text style={styles.description}>{weather.description}</Text>

            <View style={styles.metrics}>
              <View style={styles.metric}>
                <Text style={styles.metricLabel}>Vento</Text>
                <Text style={styles.metricValue}>{weather.wind} m/s</Text>
              </View>
            </View>
          </View>
        )}

        {!weather && !error && !loading && (
          <Text style={styles.helper}>
            Dica: teste com Maricá, Rio de Janeiro ou outra cidade. Não precisa de chave de API.
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0b1221",
    paddingHorizontal: 20,
  },
  content: {
    paddingVertical: 32,
    gap: 18,
  },
  header: {
    gap: 8,
    backgroundColor: "#0f172a",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#1f2937",
  },
  title: {
    color: "#e2e8f0",
    fontSize: 30,
    fontWeight: "800",
  },
  subtitle: {
    color: "#94a3b8",
    fontSize: 15,
    lineHeight: 22,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(56,189,248,0.12)",
    borderColor: "rgba(56,189,248,0.3)",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeText: {
    color: "#7dd3fc",
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  card: {
    backgroundColor: "#111827",
    borderRadius: 16,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: "#1f2937",
  },
  label: {
    color: "#cbd5e1",
    fontSize: 14,
    fontWeight: "600",
  },
  input: {
    backgroundColor: "#0f172a",
    color: "#e2e8f0",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#1f2937",
  },
  button: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#0f172a",
    fontSize: 16,
    fontWeight: "700",
  },
  error: {
    color: "#fca5a5",
    fontSize: 14,
    marginTop: 4,
  },
  result: {
    backgroundColor: "#111827",
    borderRadius: 16,
    padding: 18,
    gap: 6,
    borderWidth: 1,
    borderColor: "#1f2937",
  },
  cityName: {
    color: "#e2e8f0",
    fontSize: 20,
    fontWeight: "700",
  },
  temperature: {
    color: "#38bdf8",
    fontSize: 48,
    fontWeight: "800",
  },
  description: {
    color: "#cbd5e1",
    fontSize: 16,
    textTransform: "capitalize",
  },
  metrics: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  metric: {
    backgroundColor: "#0f172a",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2937",
    minWidth: 90,
  },
  metricLabel: {
    color: "#94a3b8",
    fontSize: 13,
  },
  metricValue: {
    color: "#e2e8f0",
    fontSize: 16,
    fontWeight: "700",
  },
  helper: {
    color: "#64748b",
    fontSize: 14,
    textAlign: "center",
    paddingHorizontal: 12,
  },
});
