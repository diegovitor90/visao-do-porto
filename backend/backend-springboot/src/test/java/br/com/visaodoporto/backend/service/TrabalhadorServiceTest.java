
package br.com.visaodoporto.backend.service;

import br.com.visaodoporto.backend.entity.Trabalhador;
import br.com.visaodoporto.backend.repository.TrabalhadorRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class TrabalhadorServiceTest {

    private TrabalhadorRepository repository;
    private TrabalhadorService service;

    @BeforeEach
    void configurar() {
        repository = mock(TrabalhadorRepository.class);
        service = new TrabalhadorService(repository);
    }

    @Test
    void deveCadastrarTrabalhador() {

        when(repository.save(any(Trabalhador.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        Trabalhador trabalhador = service.cadastrar(
            "João Silva",
            "PORTO-001",
            "Operadora Portuária A"
        );

        assertEquals("João Silva", trabalhador.getNome());
        assertEquals("PORTO-001", trabalhador.getMatricula());
        assertTrue(trabalhador.isAtivo());

        verify(repository).save(any(Trabalhador.class));
    }

    @Test
    void naoDeveCadastrarMatriculaDuplicada() {

        when(repository.existsByMatricula("PORTO-001"))
            .thenReturn(true);

        assertThrows(
            IllegalArgumentException.class,
            () -> service.cadastrar(
                "João Silva",
                "PORTO-001",
                "Operadora Portuária A"
            )
        );

        verify(repository, never()).save(any());
    }

    @Test
    void deveDesativarTrabalhadorExistente() {
        java.util.UUID id = java.util.UUID.randomUUID();
        Trabalhador trabalhador = new Trabalhador("João Silva", "PORTO-001", "Operadora Portuária A");
        when(repository.findById(id)).thenReturn(java.util.Optional.of(trabalhador));
        when(repository.save(trabalhador)).thenReturn(trabalhador);

        assertFalse(service.alterarAtivo(id, false).isAtivo());
        verify(repository).save(trabalhador);
    }

    @Test
    void naoDeveAlterarTrabalhadorInexistente() {
        java.util.UUID id = java.util.UUID.randomUUID();
        when(repository.findById(id)).thenReturn(java.util.Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> service.alterarAtivo(id, false));
        verify(repository, never()).save(any());
    }

    @Test
    void deveCadastrarComCargoESetorOpcionais() {
        when(repository.save(any(Trabalhador.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        Trabalhador comCargo = service.cadastrar(
            "João Silva", "PORTO-002", "Operadora Portuária A", " Conferente ", "  ");

        assertEquals("Conferente", comCargo.getCargo());
        assertNull(comCargo.getSetor());

        Trabalhador semCampos = service.cadastrar("Maria Souza", "PORTO-003", "Operadora Portuária A");
        assertNull(semCampos.getCargo());
        assertNull(semCampos.getSetor());
    }
}
