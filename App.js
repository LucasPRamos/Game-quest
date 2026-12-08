import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';

const API_URL = 'http://localhost:3000/conquistas';

export default function App() {
  const [conquistas, setConquistas] = useState([]);
  const [filtro, setFiltro] = useState('Todas');
  const [titulo, setTitulo] = useState('');
  const [jogo, setJogo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [plataforma, setPlataforma] = useState('Steam');

  async function carregar() {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setConquistas(data);
    } catch {
      Alert.alert('Erro', 'Confira se o json-server está rodando na porta 3000.');
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function criar() {
    if (!titulo.trim() || !jogo.trim()) return;

    const nova = {
      titulo: titulo.trim(),
      jogo: jogo.trim(),
      plataforma,
      descricao: descricao.trim() || 'Desafio da comunidade.',
      concluida: false,
    };

    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nova),
    });
    const criada = await res.json();
    setConquistas([criada, ...conquistas]);
    setTitulo('');
    setJogo('');
    setDescricao('');
  }

  async function alternar(item) {
    const novoStatus = !item.concluida;
    await fetch(`${API_URL}/${item.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ concluida: novoStatus }),
    });
    setConquistas(
      conquistas.map((c) => (c.id === item.id ? { ...c, concluida: novoStatus } : c))
    );
  }

  const lista =
    filtro === 'Todas'
      ? conquistas
      : conquistas.filter((c) => c.plataforma === filtro);

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Gamer Quests</Text>

      <TextInput
        style={styles.input}
        placeholder="Título do desafio"
        placeholderTextColor="#a3a3a3"
        value={titulo}
        onChangeText={setTitulo}
      />
      <TextInput
        style={styles.input}
        placeholder="Jogo (Steam, Epic, etc.)"
        placeholderTextColor="#a3a3a3"
        value={jogo}
        onChangeText={setJogo}
      />
      <TextInput
        style={[styles.input, styles.inputDescricao]}
        placeholder="Descrição da conquista"
        placeholderTextColor="#a3a3a3"
        value={descricao}
        onChangeText={setDescricao}
        multiline
      />

      <View style={styles.linha}>
        {['Steam', 'Epic', 'Geral'].map((p) => (
          <TouchableOpacity
            key={p}
            style={[styles.chip, plataforma === p && styles.ativo]}
            onPress={() => setPlataforma(p)}
          >
            <Text style={[styles.textoChip, plataforma === p && styles.textoAtivo]}>
              {p}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.botao} onPress={criar}>
        <Text style={styles.textoBotao}>Salvar Desafio</Text>
      </TouchableOpacity>

      <View style={styles.linha}>
        {['Todas', 'Steam', 'Epic', 'Geral'].map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, filtro === f && styles.ativo]}
            onPress={() => setFiltro(f)}
          >
            <Text style={[styles.textoChip, filtro === f && styles.textoAtivo]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={lista}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, item.concluida && styles.cardConcluido]}
            onPress={() => alternar(item)}
          >
            <Text style={styles.cardTitulo}>
              {item.concluida ? '✅ ' : '⬜ '}
              {item.titulo} ({item.plataforma})
            </Text>
            <Text style={styles.cardSub}>
              {item.jogo} — {item.descricao}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090b',
    padding: 16,
    paddingTop: 48,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#dc2626',
    paddingLeft: 10,
  },
  input: {
    backgroundColor: '#18181b',
    color: '#ffffff',
    borderWidth: 1,
    borderColor: '#3f3f46',
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  inputDescricao: {
    minHeight: 68,
    textAlignVertical: 'top',
  },
  linha: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  chip: {
    backgroundColor: '#18181b',
    borderWidth: 1,
    borderColor: '#ffffff',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  ativo: {
    backgroundColor: '#dc2626',
    borderColor: '#dc2626',
  },
  textoChip: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  textoAtivo: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  botao: {
    backgroundColor: '#dc2626',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  textoBotao: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  card: {
    backgroundColor: '#18181b',
    borderWidth: 1,
    borderColor: '#27272a',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  cardConcluido: {
    borderColor: '#dc2626',
  },
  cardTitulo: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  cardSub: {
    color: '#e4e4e7',
    fontSize: 13,
    marginTop: 4,
  },
});