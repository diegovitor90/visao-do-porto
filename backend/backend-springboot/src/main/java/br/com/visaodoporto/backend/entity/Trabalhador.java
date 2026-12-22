
package br.com.visaodoporto.backend.entity;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "trabalhadores")
public class Trabalhador {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String nome;

    @Column(nullable = false, unique = true)
    private String matricula;

    @Column(nullable = false)
    private String empresa;

    @Column(nullable = false)
    private boolean ativo = true;

    /** Opcional. Texto livre, por exemplo "Operador de guindaste". */
    @Column(length = 100)
    private String cargo;

    /** Opcional. Código do setor ou área, por exemplo "BERCO-102". */
    @Column(length = 100)
    private String setor;

    protected Trabalhador() {
    }

    public Trabalhador(
            String nome,
            String matricula,
            String empresa) {

        this(nome, matricula, empresa, null, null);
    }

    public Trabalhador(
            String nome,
            String matricula,
            String empresa,
            String cargo,
            String setor) {

        this.nome = nome;
        this.matricula = matricula;
        this.empresa = empresa;
        this.cargo = cargo;
        this.setor = setor;
    }

    public UUID getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public String getMatricula() {
        return matricula;
    }

    public String getEmpresa() {
        return empresa;
    }

    public String getCargo() {
        return cargo;
    }

    public String getSetor() {
        return setor;
    }

    public boolean isAtivo() {
        return ativo;
    }

    /** Ativa ou desativa o trabalhador. Inativo não recebe novas capacitações. */
    public void alterarAtivo(boolean ativo) {
        this.ativo = ativo;
    }
}
