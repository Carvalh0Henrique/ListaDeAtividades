import React, { useEffect, useMemo, useReducer, useState } from 'react';
import { FlatList, Image, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

type Produto = {
  id: number;
  nome: string;
  preco: number;
  imagem: string;
};

type FavoritosAction =
  | { type: 'TOGGLE_FAVORITO'; payload: Produto }
  | { type: 'REMOVER_FAVORITO'; payload: number };

const produtos: Produto[] = [
  {
    id: 1,
    nome: 'Tênis Esportivo',
    preco: 249.9,
    imagem: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700',
  },
  {
    id: 2,
    nome: 'Relógio Minimalista',
    preco: 189.9,
    imagem: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700',
  },
  {
    id: 3,
    nome: 'Mochila Urbana',
    preco: 139.9,
    imagem: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700',
  },
  {
    id: 4,
    nome: 'Fone Bluetooth',
    preco: 99.9,
    imagem: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700',
  },
  {
    id: 5,
    nome: 'Óculos de Sol',
    preco: 79.9,
    imagem: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700',
  },
  {
    id: 6,
    nome: 'Camiseta Básica',
    preco: 59.9,
    imagem: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700',
  },
];

function favoritosReducer(state: Produto[], action: FavoritosAction): Produto[] {
  switch (action.type) {
    case 'TOGGLE_FAVORITO': {
      const produtoJaFavoritado = state.some(
        (produto) => produto.id === action.payload.id
      );

      if (produtoJaFavoritado) {
        return state.filter((produto) => produto.id !== action.payload.id);
      }

      return [...state, action.payload];
    }

    case 'REMOVER_FAVORITO':
      return state.filter((produto) => produto.id !== action.payload);

    default:
      return state;
  }
}

function formatarPreco(valor: number): string {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export default function App() {
  const [filtro, setFiltro] = useState('');
  const [mensagemFiltro, setMensagemFiltro] = useState('Digite para buscar um produto.');
  const [favoritos, dispatch] = useReducer(favoritosReducer, []);

  const produtosFiltrados = useMemo(() => {
    const filtroNormalizado = filtro.trim().toLowerCase();

    if (!filtroNormalizado) {
      return produtos;
    }

    return produtos.filter((produto) =>
      produto.nome.toLowerCase().includes(filtroNormalizado)
    );
  }, [filtro]);

  useEffect(() => {
    const filtroNormalizado = filtro.trim();

    if (!filtroNormalizado) {
      setMensagemFiltro('Digite para buscar um produto.');
      return;
    }

    setMensagemFiltro(
      `Filtro aplicado: "${filtroNormalizado}". ${produtosFiltrados.length} produto(s) encontrado(s).`
    );
  }, [filtro, produtosFiltrados.length]);

  function produtoEstaFavoritado(id: number): boolean {
    return favoritos.some((produto) => produto.id === id);
  }

  function renderProduto({ item }: { item: Produto }) {
    const favoritado = produtoEstaFavoritado(item.id);

    return (
      <View style={styles.cardProduto}>
        <Image source={{ uri: item.imagem }} style={styles.imagemProduto} />

        <View style={styles.conteudoProduto}>
          <View style={styles.infoProduto}>
            <Text style={styles.nomeProduto}>{item.nome}</Text>
            <Text style={styles.precoProduto}>{formatarPreco(item.preco)}</Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.botaoFavorito,
              favoritado && styles.botaoFavoritoAtivo,
            ]}
            onPress={() =>
              dispatch({ type: 'TOGGLE_FAVORITO', payload: item })
            }
          >
            <Text
              style={[
                styles.textoBotaoFavorito,
                favoritado && styles.textoBotaoFavoritoAtivo,
              ]}
            >
              {favoritado ? '♥ Favorito' : '♡ Favoritar'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f7fb" />

      <FlatList
        data={produtosFiltrados}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderProduto}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <Text style={styles.iconeHeader}>🛍️</Text>
              <Text style={styles.titulo}>Catálogo de Produtos</Text>
              <Text style={styles.subtitulo}>
                Encontre produtos, filtre por nome e salve seus favoritos.
              </Text>
            </View>

            <View style={styles.areaFiltro}>
              <Text style={styles.labelFiltro}>Buscar produto</Text>
              <TextInput
                value={filtro}
                onChangeText={setFiltro}
                placeholder="Ex: tênis, mochila, relógio..."
                placeholderTextColor="#94a3b8"
                style={styles.input}
              />
              <Text style={styles.mensagemFiltro}>{mensagemFiltro}</Text>
            </View>

            <View style={styles.areaFavoritos}>
              <View style={styles.cabecalhoSecao}>
                <Text style={styles.tituloSecao}>Favoritos</Text>
                <Text style={styles.contadorFavoritos}>{favoritos.length}</Text>
              </View>

              {favoritos.length === 0 ? (
                <View style={styles.favoritosVazio}>
                  <Text style={styles.textoFavoritosVazio}>
                    Nenhum produto favoritado ainda.
                  </Text>
                </View>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.listaFavoritos}
                >
                  {favoritos.map((produto) => (
                    <View key={produto.id} style={styles.cardFavorito}>
                      <Image
                        source={{ uri: produto.imagem }}
                        style={styles.imagemFavorito}
                      />
                      <Text numberOfLines={1} style={styles.nomeFavorito}>
                        {produto.nome}
                      </Text>
                      <Text style={styles.precoFavorito}>
                        {formatarPreco(produto.preco)}
                      </Text>

                      <TouchableOpacity
                        activeOpacity={0.8}
                        style={styles.botaoRemoverFavorito}
                        onPress={() =>
                          dispatch({
                            type: 'REMOVER_FAVORITO',
                            payload: produto.id,
                          })
                        }
                      >
                        <Text style={styles.textoRemoverFavorito}>Remover</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              )}
            </View>

            <View style={styles.cabecalhoSecaoProdutos}>
              <Text style={styles.tituloSecao}>Produtos</Text>
              <Text style={styles.totalProdutos}>
                {produtosFiltrados.length} item(ns)
              </Text>
            </View>
          </>
        }
        ListEmptyComponent={
          <View style={styles.listaVazia}>
            <Text style={styles.textoListaVazia}>Nenhum produto encontrado.</Text>
            <Text style={styles.textoListaVaziaSecundario}>
              Tente pesquisar por outro nome.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f7fb',
  },
  container: {
    padding: 20,
    paddingBottom: 36,
  },
  header: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 28,
    padding: 24,
    marginBottom: 18,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
  },
  iconeHeader: {
    fontSize: 48,
    marginBottom: 8,
  },
  titulo: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
  },
  subtitulo: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    color: '#64748b',
    textAlign: 'center',
  },
  areaFiltro: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 18,
    marginBottom: 18,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 2,
  },
  labelFiltro: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#0f172a',
    backgroundColor: '#f8fafc',
  },
  mensagemFiltro: {
    marginTop: 10,
    fontSize: 13,
    color: '#64748b',
  },
  areaFavoritos: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 18,
    marginBottom: 18,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 2,
  },
  cabecalhoSecao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  tituloSecao: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
  },
  contadorFavoritos: {
    minWidth: 34,
    textAlign: 'center',
    borderRadius: 999,
    overflow: 'hidden',
    paddingVertical: 5,
    paddingHorizontal: 10,
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    fontWeight: '800',
  },
  favoritosVazio: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
    borderRadius: 18,
    padding: 18,
    backgroundColor: '#f8fafc',
  },
  textoFavoritosVazio: {
    color: '#64748b',
    textAlign: 'center',
  },
  listaFavoritos: {
    gap: 12,
    paddingRight: 4,
  },
  cardFavorito: {
    width: 150,
    backgroundColor: '#f8fafc',
    borderRadius: 18,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  imagemFavorito: {
    width: '100%',
    height: 84,
    borderRadius: 14,
    backgroundColor: '#e2e8f0',
  },
  nomeFavorito: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  precoFavorito: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: '800',
    color: '#2563eb',
  },
  botaoRemoverFavorito: {
    marginTop: 8,
    backgroundColor: '#fee2e2',
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  textoRemoverFavorito: {
    color: '#dc2626',
    fontWeight: '700',
    fontSize: 12,
  },
  cabecalhoSecaoProdutos: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalProdutos: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '700',
  },
  cardProduto: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    marginBottom: 14,
    overflow: 'hidden',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  imagemProduto: {
    width: '100%',
    height: 190,
    backgroundColor: '#e2e8f0',
  },
  conteudoProduto: {
    padding: 16,
  },
  infoProduto: {
    marginBottom: 14,
  },
  nomeProduto: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
  },
  precoProduto: {
    marginTop: 4,
    fontSize: 18,
    fontWeight: '900',
    color: '#2563eb',
  },
  botaoFavorito: {
    minHeight: 46,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  botaoFavoritoAtivo: {
    backgroundColor: '#ef4444',
    borderColor: '#ef4444',
  },
  textoBotaoFavorito: {
    color: '#334155',
    fontSize: 15,
    fontWeight: '800',
  },
  textoBotaoFavoritoAtivo: {
    color: '#ffffff',
  },
  listaVazia: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
  },
  textoListaVazia: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0f172a',
  },
  textoListaVaziaSecundario: {
    marginTop: 6,
    fontSize: 14,
    color: '#64748b',
  },
});