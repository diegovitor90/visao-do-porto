package br.com.visaodoporto.backend.service;

import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import br.com.visaodoporto.backend.entity.Trabalhador;
import br.com.visaodoporto.backend.repository.TrabalhadorRepository;

@Service
@Transactional(readOnly = true)
public class TrabalhadorService {
    private final TrabalhadorRepository repository;

    public TrabalhadorService(TrabalhadorRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public Trabalhador cadastrar(String nome, String matricula, String empresa) {
        return cadastrar(nome, matricula, empresa, null, null);
    }

    /** Cadastro com cargo e setor opcionais (em branco vira null). */
    @Transactional
    public Trabalhador cadastrar(String nome, String matricula, String empresa, String cargo, String setor) {
        if (nome == null || nome.isBlank() || matricula == null || matricula.isBlank()
                || empresa == null || empresa.isBlank()) {
            throw new IllegalArgumentException("Nome, matrícula e empresa são obrigatórios.");
        }
        String codigo = matricula.strip();
        if (repository.existsByMatricula(codigo)) {
            throw new IllegalArgumentException("Matrícula já cadastrada.");
        }
        return repository.save(new Trabalhador(nome.strip(), codigo, empresa.strip(),
                opcional(cargo), opcional(setor)));
    }

    private static String opcional(String valor) {
        return valor == null || valor.isBlank() ? null : valor.strip();
    }

    public List<Trabalhador> listar() { return repository.findAll(); }

    /** Ativa ou desativa. Repetir o mesmo valor não é erro (operação idempotente). */
    @Transactional
    public Trabalhador alterarAtivo(UUID id, boolean ativo) {
        Trabalhador trabalhador = buscarPorId(id);
        trabalhador.alterarAtivo(ativo);
        return repository.save(trabalhador);
    }

    public Trabalhador buscarPorId(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Trabalhador não encontrado."));
    }
}
